# A program's icons, ours in place of the ones it has (scripts/build.js:
# programAsOurs). rcedit changes only the first of a program's icons, the
# one Explorer and shortcuts show; Firefox's has several, and its windows
# (so the taskbar) take theirs from another one (32512, Windows'
# IDI_APPLICATION). Each of those named here is replaced with an .ico file,
# through Windows' own resource updating; an .ico given for several shares
# the pictures, and pictures no longer used by any icon are taken out.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/icons.ps1 -Exe <program> -Icons "1=<a.ico>;32512=<a.ico>;..."
param(
  [Parameter(Mandatory = $true)][string]$Exe,
  [Parameter(Mandatory = $true)][string]$Icons
)
$ErrorActionPreference = 'Stop'

Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Security.Cryptography;

public static class MosaicIcons {
  [DllImport("kernel32", SetLastError = true, CharSet = CharSet.Unicode)] static extern IntPtr LoadLibraryExW(string path, IntPtr file, uint flags);
  [DllImport("kernel32", SetLastError = true)] static extern bool FreeLibrary(IntPtr module);
  delegate bool NameProc(IntPtr module, IntPtr type, IntPtr name, IntPtr param);
  delegate bool LangProc(IntPtr module, IntPtr type, IntPtr name, ushort lang, IntPtr param);
  [DllImport("kernel32", SetLastError = true)] static extern bool EnumResourceNamesW(IntPtr module, IntPtr type, NameProc proc, IntPtr param);
  [DllImport("kernel32", SetLastError = true)] static extern bool EnumResourceLanguagesW(IntPtr module, IntPtr type, IntPtr name, LangProc proc, IntPtr param);
  [DllImport("kernel32", SetLastError = true)] static extern IntPtr FindResourceExW(IntPtr module, IntPtr type, IntPtr name, ushort lang);
  [DllImport("kernel32", SetLastError = true)] static extern IntPtr LoadResource(IntPtr module, IntPtr resource);
  [DllImport("kernel32", SetLastError = true)] static extern IntPtr LockResource(IntPtr data);
  [DllImport("kernel32", SetLastError = true)] static extern uint SizeofResource(IntPtr module, IntPtr resource);
  [DllImport("kernel32", SetLastError = true, CharSet = CharSet.Unicode)] static extern IntPtr BeginUpdateResourceW(string path, bool deleteExisting);
  [DllImport("kernel32", SetLastError = true)] static extern bool UpdateResourceW(IntPtr update, IntPtr type, IntPtr name, ushort lang, byte[] data, uint size);
  [DllImport("kernel32", SetLastError = true)] static extern bool EndUpdateResourceW(IntPtr update, bool discard);

  const uint AS_DATAFILE = 0x2, AS_IMAGE_RESOURCE = 0x20;
  static readonly IntPtr RT_ICON = (IntPtr)3, RT_GROUP_ICON = (IntPtr)14;

  class Group { public int Id; public ushort Lang; public List<int> Pictures = new List<int>(); }
  class Picture { public byte Width, Height, Colors; public ushort Planes, Bits; public byte[] Data; }

  static Exception Failed(string what) { return new Exception(what + " (Windows error " + Marshal.GetLastWin32Error() + ")"); }
  static bool IsId(IntPtr name) { return ((long)name >> 16) == 0; }

  // What the program has: each icon (group) and the pictures it uses, and
  // every picture's number, with its language.
  static void Read(string exe, List<Group> groups, Dictionary<int, ushort> pictures) {
    IntPtr module = LoadLibraryExW(exe, IntPtr.Zero, AS_DATAFILE | AS_IMAGE_RESOURCE);
    if (module == IntPtr.Zero) throw Failed("Couldn't open " + exe);
    try {
      var iconIds = new List<int>();
      EnumResourceNamesW(module, RT_ICON, (m, t, name, p) => { if (IsId(name)) iconIds.Add((int)name); return true; }, IntPtr.Zero);
      foreach (int id in iconIds) {
        EnumResourceLanguagesW(module, RT_ICON, (IntPtr)id, (m, t, n, lang, p) => { pictures[id] = lang; return true; }, IntPtr.Zero);
      }
      var groupIds = new List<int>();
      EnumResourceNamesW(module, RT_GROUP_ICON, (m, t, name, p) => { if (IsId(name)) groupIds.Add((int)name); return true; }, IntPtr.Zero);
      foreach (int id in groupIds) {
        var langs = new List<ushort>();
        EnumResourceLanguagesW(module, RT_GROUP_ICON, (IntPtr)id, (m, t, n, lang, p) => { langs.Add(lang); return true; }, IntPtr.Zero);
        foreach (ushort lang in langs) {
          IntPtr found = FindResourceExW(module, RT_GROUP_ICON, (IntPtr)id, lang);
          if (found == IntPtr.Zero) continue;
          int size = (int)SizeofResource(module, found);
          byte[] data = new byte[size];
          Marshal.Copy(LockResource(LoadResource(module, found)), data, 0, size);
          var group = new Group { Id = id, Lang = lang };
          int count = BitConverter.ToUInt16(data, 4);
          for (int i = 0; i < count && 6 + 14 * i + 14 <= size; i++) group.Pictures.Add(BitConverter.ToUInt16(data, 6 + 14 * i + 12));
          groups.Add(group);
        }
      }
    } finally {
      FreeLibrary(module);
    }
  }

  // An .ico file's pictures.
  static List<Picture> ReadIco(string path) {
    byte[] b = File.ReadAllBytes(path);
    if (b.Length < 6 || BitConverter.ToUInt16(b, 0) != 0 || BitConverter.ToUInt16(b, 2) != 1) throw new Exception(path + " isn't an .ico file");
    int count = BitConverter.ToUInt16(b, 4);
    var list = new List<Picture>();
    for (int i = 0; i < count; i++) {
      int o = 6 + 16 * i;
      int size = BitConverter.ToInt32(b, o + 8), at = BitConverter.ToInt32(b, o + 12);
      if (size <= 0 || at < 0 || at + size > b.Length) throw new Exception(path + ": picture " + i + " runs past its end");
      byte[] data = new byte[size];
      Array.Copy(b, at, data, 0, size);
      list.Add(new Picture { Width = b[o], Height = b[o + 1], Colors = b[o + 2], Planes = BitConverter.ToUInt16(b, o + 4), Bits = BitConverter.ToUInt16(b, o + 6), Data = data });
    }
    if (list.Count == 0) throw new Exception(path + " has no pictures");
    return list;
  }

  // `icons`: icon number -> .ico file. Returns what was done, to print.
  public static string Set(string exe, Dictionary<int, string> icons) {
    var groups = new List<Group>();
    var pictures = new Dictionary<int, ushort>();
    Read(exe, groups, pictures);
    // (The program's own language, for what's added: its first icon's.)
    ushort mainLang = groups.Count > 0 ? groups.OrderBy(g => g.Id).First().Lang : (ushort)1033;
    // Each .ico's pictures, numbered after the program's last, once per content.
    int next = (pictures.Count > 0 ? pictures.Keys.Max() : 0) + 1;
    var byContent = new Dictionary<string, KeyValuePair<List<Picture>, List<int>>>();
    var forIcon = new Dictionary<int, KeyValuePair<List<Picture>, List<int>>>();
    var added = new List<KeyValuePair<int, byte[]>>();
    using (var sha = SHA256.Create()) {
      foreach (var entry in icons) {
        string key = BitConverter.ToString(sha.ComputeHash(File.ReadAllBytes(entry.Value)));
        if (!byContent.ContainsKey(key)) {
          var list = ReadIco(entry.Value);
          var ids = new List<int>();
          foreach (var picture in list) { ids.Add(next); added.Add(new KeyValuePair<int, byte[]>(next, picture.Data)); next++; }
          byContent[key] = new KeyValuePair<List<Picture>, List<int>>(list, ids);
        }
        forIcon[entry.Key] = byContent[key];
      }
    }
    // Pictures only the icons being replaced used: taken out.
    var kept = new HashSet<int>(groups.Where(g => !icons.ContainsKey(g.Id)).SelectMany(g => g.Pictures));
    var dropped = groups.Where(g => icons.ContainsKey(g.Id)).SelectMany(g => g.Pictures).Distinct().Where(id => !kept.Contains(id) && pictures.ContainsKey(id)).ToList();

    IntPtr update = BeginUpdateResourceW(exe, false);
    if (update == IntPtr.Zero) throw Failed("Couldn't change " + exe);
    bool done = false;
    try {
      foreach (int id in dropped) {
        if (!UpdateResourceW(update, RT_ICON, (IntPtr)id, pictures[id], null, 0)) throw Failed("Couldn't take out picture " + id);
      }
      foreach (var picture in added) {
        if (!UpdateResourceW(update, RT_ICON, (IntPtr)picture.Key, mainLang, picture.Value, (uint)picture.Value.Length)) throw Failed("Couldn't add picture " + picture.Key);
      }
      foreach (var entry in forIcon) {
        var list = entry.Value.Key;
        var ids = entry.Value.Value;
        var dir = new MemoryStream();
        var w = new BinaryWriter(dir);
        w.Write((ushort)0); w.Write((ushort)1); w.Write((ushort)list.Count);
        for (int i = 0; i < list.Count; i++) {
          var p = list[i];
          w.Write(p.Width); w.Write(p.Height); w.Write(p.Colors); w.Write((byte)0);
          w.Write(p.Planes); w.Write(p.Bits); w.Write((uint)p.Data.Length); w.Write((ushort)ids[i]);
        }
        byte[] bytes = dir.ToArray();
        // In each language the icon's in (in the program's, if it's new).
        var langs = groups.Where(g => g.Id == entry.Key).Select(g => g.Lang).Distinct().ToList();
        if (langs.Count == 0) langs.Add(mainLang);
        foreach (ushort lang in langs) {
          if (!UpdateResourceW(update, RT_GROUP_ICON, (IntPtr)entry.Key, lang, bytes, (uint)bytes.Length)) throw Failed("Couldn't set icon " + entry.Key);
        }
      }
      done = true;
    } finally {
      if (!EndUpdateResourceW(update, !done) && done) throw Failed("Couldn't write " + exe);
    }
    return "icons " + string.Join(", ", icons.Keys.OrderBy(k => k)) + ": " + added.Count + " pictures in, " + dropped.Count + " out";
  }
}
'@

$map = New-Object 'System.Collections.Generic.Dictionary[int,string]'
foreach ($pair in $Icons.Split(';')) {
  if (-not $pair.Trim()) { continue }
  $id, $path = $pair.Split('=', 2)
  if (-not (Test-Path -LiteralPath $path)) { throw "No icon at $path" }
  $map[[int]$id] = (Resolve-Path -LiteralPath $path).Path
}
[MosaicIcons]::Set((Resolve-Path -LiteralPath $Exe).Path, $map)
