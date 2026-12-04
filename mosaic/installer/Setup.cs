/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Mosaic Browser's installer: our own window in front of Firefox's installer
// (NSIS), which does the installing itself, silently, as it would with its
// own wizard: the files, the shortcuts, the uninstaller, Windows knowing the
// browser (to be made the default), asking for an administrator's permission
// where the folder needs it. What this adds is how it looks: one window, in
// the browser's light or dark and its accent, with Install, a few options,
// a progress bar and Open Mosaic Browser. Run with --update (by the browser's
// own update: modules/Updates.sys.mjs), it installs at once, over the copy
// that's installed, and starts it again.
//
// Firefox's installer travels inside this program, after its end
// (Payload): written there by the build folder's scripts/build.js
// (setupAsOurs), with a few lines about it and its SHA-256, which it's
// checked against before it's run.
//
// The same program, without the payload, is the installed copy's
// uninstaller (uninstall\mosaic-uninstall.exe, which Windows' list of
// installed apps runs): its own window in front of Firefox's uninstaller
// (helper.exe), run silently, and, if asked, everything Mosaic Browser keeps on
// this computer deleted too (UserData): the install's own profile, and its
// Windows Hello key.
//
// Built with Windows' own C# compiler (.NET Framework 4.8, in every
// Windows 10 and 11), so C# 5: no string interpolation, no ?. and the like.
//
//   MosaicSetup.exe                   the installer
//   MosaicSetup.exe --update          install at once, over the installed copy, and start it
//   MosaicSetup.exe --verify <file>   the payload checked: "ok <sha256>" (or why not) written to <file>
//   MosaicSetup.exe --render <dir>    each screen, light and dark, drawn to PNGs in <dir>
//   mosaic-uninstall.exe --uninstall [--folder <dir>]
//                                       the uninstaller (of the copy it's in, or in <dir>)
//   mosaic-uninstall.exe --uninstall --dry-run <file> [--folder <dir>]
//                                       what uninstalling and deleting the data would remove, written to <file>; nothing changed

using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Automation.Peers;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Markup;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Media.Imaging;
using System.Windows.Shapes;
using System.Windows.Threading;
using Microsoft.Win32;

namespace Mosaic.Setup
{
    /// <summary>
    /// Where the program starts, and which of its ways it's run: the
    /// installer, the uninstaller, the payload checked or the screens drawn.
    /// </summary>
    static class Program
    {
        /// <summary>
        /// The program's start: Windows' DLLs kept to System32's, then Start.
        /// </summary>
        /// <param name="args">the command line's arguments</param>
        /// <returns>the program's exit code</returns>
        [STAThread]
        static int Main(string[] args)
        {
            SystemDllsOnly();
            return Start(args);
        }

        /// <summary>
        /// Windows' own DLLs (cryptography, text, graphics...), which .NET and
        /// its windows load as they're needed, found in System32 alone: by
        /// default Windows looks beside the program first, and this program is
        /// run from Downloads, where a site could have left a DLL of the same
        /// name (and CRYPTSP.dll left there was loaded). Before anything of
        /// the windows is: Start is compiled only once it's called.
        /// </summary>
        static void SystemDllsOnly()
        {
            SetDefaultDllDirectories(LoadLibrarySearchSystem32);
            SetDllDirectory("");
        }

        const uint LoadLibrarySearchSystem32 = 0x800;

        /// <summary>Sets where Windows looks for the DLLs this process loads.</summary>
        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool SetDefaultDllDirectories(uint directoryFlags);

        /// <summary>
        /// Adds a folder to where DLLs are looked for; given an empty string,
        /// takes the current folder out of it.
        /// </summary>
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        static extern bool SetDllDirectory(string path);

        /// <summary>
        /// The program run as its arguments ask: the payload checked
        /// (--verify), the screens drawn (--render), the uninstaller, or the
        /// installer's window.
        /// </summary>
        /// <param name="args">the command line's arguments</param>
        /// <returns>the program's exit code</returns>
        [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
        static int Start(string[] args)
        {
            // (What changes told to screen readers, as .NET 4.7.1 and later
            // do it: a program built without a target framework, as this is,
            // gets the old ways unless it asks.)
            AppContext.SetSwitch("Switch.UseLegacyAccessibilityFeatures", false);
            AppContext.SetSwitch("Switch.UseLegacyAccessibilityFeatures.2", false);
            AppContext.SetSwitch("Switch.UseLegacyAccessibilityFeatures.3", false);
            int at = Array.IndexOf(args, "--verify");
            if (at >= 0 && at + 1 < args.Length) return Payload.Verify(args[at + 1]);
            at = Array.IndexOf(args, "--render");
            if (at >= 0 && at + 1 < args.Length) return Snapshots.Render(args[at + 1]);
            string self = System.IO.Path.GetFileName(Process.GetCurrentProcess().MainModule.FileName);
            if (Array.IndexOf(args, "--uninstall") >= 0 || self.StartsWith("mosaic-uninstall", StringComparison.OrdinalIgnoreCase) || self.StartsWith("projectb-uninstall", StringComparison.OrdinalIgnoreCase)) return Uninstaller.Run(args);
            var app = new Application();
            app.ShutdownMode = ShutdownMode.OnMainWindowClose;
            // (--folder: the copy that asked for the update, as it said where it is.)
            int folderAt = Array.IndexOf(args, "--folder");
            var window = new SetupWindow(Array.IndexOf(args, "--update") >= 0, folderAt >= 0 && folderAt + 1 < args.Length ? args[folderAt + 1] : null);
            return app.Run(window);
        }
    }

    /// <summary>
    /// What this program is: its version and Firefox's (AssemblyInfo.cs, as
    /// the build writes it).
    /// </summary>
    static class About
    {
        /// <summary>This program's version; empty if it wasn't given one.</summary>
        public static string Version
        {
            get
            {
                var a = (AssemblyInformationalVersionAttribute)Attribute.GetCustomAttribute(Assembly.GetExecutingAssembly(), typeof(AssemblyInformationalVersionAttribute));
                return a != null ? a.InformationalVersion : "";
            }
        }

        /// <summary>
        /// The version of Firefox it's made from (the assembly's "Firefox"
        /// metadata); empty if it wasn't given one.
        /// </summary>
        public static string Firefox
        {
            get
            {
                foreach (AssemblyMetadataAttribute a in Attribute.GetCustomAttributes(Assembly.GetExecutingAssembly(), typeof(AssemblyMetadataAttribute)))
                {
                    if (a.Key == "Firefox") return a.Value;
                }
                return "";
            }
        }
    }

    /// <summary>
    /// Firefox's installer, after this program's own end:
    ///   [this program][the installer][its lines][the installer's length, 8 bytes][the lines' length, 8 bytes]["PBSETUP1"]
    /// The lines: name=, sha256=, bytes= (the installed files' size), as key=value.
    /// </summary>
    sealed class Payload
    {
        const string Magic = "PBSETUP1";
        const int Footer = 24;

        readonly string path;
        readonly long offset;
        readonly long length;
        readonly Dictionary<string, string> lines;

        /// <summary>A payload found in `path` (Open).</summary>
        /// <param name="path">the file it's in: this program's</param>
        /// <param name="offset">where the installer starts in that file</param>
        /// <param name="length">the installer's length, in bytes</param>
        /// <param name="lines">its lines, each value by its key</param>
        Payload(string path, long offset, long length, Dictionary<string, string> lines)
        {
            this.path = path;
            this.offset = offset;
            this.length = length;
            this.lines = lines;
        }

        /// <summary>One of its lines' values; empty if there's no such line.</summary>
        /// <param name="key">the line's key ("name", "sha256", "bytes")</param>
        /// <returns>the value, or an empty string</returns>
        public string this[string key]
        {
            get
            {
                string value;
                return lines.TryGetValue(key, out value) ? value : "";
            }
        }

        /// <summary>The installer's length, in bytes.</summary>
        public long Length { get { return length; } }

        /// <summary>This program's, or null if it has none (built alone, or cut short).</summary>
        /// <returns>the payload; null if there's none, or the file can't be read</returns>
        public static Payload Open()
        {
            try
            {
                string self = Process.GetCurrentProcess().MainModule.FileName;
                using (var file = new FileStream(self, FileMode.Open, FileAccess.Read, FileShare.Read))
                {
                    if (file.Length < Footer) return null;
                    var footer = new byte[Footer];
                    file.Seek(-Footer, SeekOrigin.End);
                    ReadAll(file, footer);
                    if (Encoding.ASCII.GetString(footer, 16, 8) != Magic) return null;
                    long length = BitConverter.ToInt64(footer, 0);
                    long linesLength = BitConverter.ToInt64(footer, 8);
                    long linesAt = file.Length - Footer - linesLength;
                    long offset = linesAt - length;
                    if (length <= 0 || linesLength <= 0 || offset <= 0) return null;
                    var text = new byte[linesLength];
                    file.Seek(linesAt, SeekOrigin.Begin);
                    ReadAll(file, text);
                    var lines = new Dictionary<string, string>();
                    foreach (string line in Encoding.UTF8.GetString(text).Split('\n'))
                    {
                        int eq = line.IndexOf('=');
                        if (eq > 0) lines[line.Substring(0, eq).Trim()] = line.Substring(eq + 1).Trim();
                    }
                    return new Payload(self, offset, length, lines);
                }
            }
            catch (IOException)
            {
                return null;
            }
        }

        /// <summary>A file's SHA-256, from an open stream of it (from its start).</summary>
        /// <param name="stream">the open stream, one that can be read from its start</param>
        /// <returns>the SHA-256, in hex, lower case</returns>
        public static string Sha256Of(Stream stream)
        {
            stream.Position = 0;
            using (var sha = SHA256.Create())
            {
                return BitConverter.ToString(sha.ComputeHash(stream)).Replace("-", "").ToLowerInvariant();
            }
        }

        /// <summary>
        /// `into` filled from `stream`, all of it: an EndOfStreamException if
        /// the stream ends first.
        /// </summary>
        /// <param name="stream">the stream read, from where it is</param>
        /// <param name="into">the bytes to fill</param>
        static void ReadAll(Stream stream, byte[] into)
        {
            int got = 0;
            while (got < into.Length)
            {
                int n = stream.Read(into, got, into.Length - got);
                if (n <= 0) throw new EndOfStreamException();
                got += n;
            }
        }

        /// <summary>The installer written to `file`; its SHA-256 (hex, lower case).</summary>
        /// <param name="file">the file to write, replaced if it's there</param>
        /// <returns>the SHA-256 of what was written, in hex, lower case</returns>
        public string ExtractTo(string file)
        {
            using (var sha = SHA256.Create())
            using (var source = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read))
            using (var target = new FileStream(file, FileMode.Create, FileAccess.Write))
            {
                source.Seek(offset, SeekOrigin.Begin);
                var buffer = new byte[1 << 20];
                long left = length;
                while (left > 0)
                {
                    int n = source.Read(buffer, 0, (int)Math.Min(buffer.Length, left));
                    if (n <= 0) throw new EndOfStreamException();
                    sha.TransformBlock(buffer, 0, n, null, 0);
                    target.Write(buffer, 0, n);
                    left -= n;
                }
                sha.TransformFinalBlock(buffer, 0, 0);
                return string.Concat(sha.Hash.Select(b => b.ToString("x2")));
            }
        }

        /// <summary>For the build: the payload taken out and checked, as installing does.</summary>
        /// <param name="report">the file the result's written to</param>
        /// <returns>0 if it matches its SHA-256; 1 if not, or there's no payload</returns>
        public static int Verify(string report)
        {
            string said;
            int code = 1;
            var payload = Open();
            if (payload == null)
            {
                said = "no payload";
            }
            else
            {
                string work = System.IO.Path.Combine(System.IO.Path.GetTempPath(), "Mosaic-Setup-verify-" + Guid.NewGuid().ToString("N").Substring(0, 8));
                Directory.CreateDirectory(work);
                try
                {
                    string sha = payload.ExtractTo(System.IO.Path.Combine(work, "payload.exe"));
                    bool ok = string.Equals(sha, payload["sha256"], StringComparison.OrdinalIgnoreCase);
                    said = (ok ? "ok " : "mismatch ") + sha + " " + payload["name"] + " " + payload.Length;
                    code = ok ? 0 : 1;
                }
                finally
                {
                    try { Directory.Delete(work, true); } catch (IOException) { }
                }
            }
            File.WriteAllText(report, said);
            return code;
        }
    }

    /// <summary>A problem the user's told of: its heading, and what to do.</summary>
    sealed class SetupException : Exception
    {
        public readonly string Title;
        /// <summary>A problem with its heading and, as its message, what to do.</summary>
        /// <param name="title">the heading</param>
        /// <param name="detail">what happened and what to do about it</param>
        public SetupException(string title, string detail) : base(detail) { Title = title; }
    }

    /// <summary>
    /// Where Mosaic Browser is, or goes; whether it's running; and Firefox's
    /// installer run, silently, with our choices.
    /// </summary>
    static class Installation
    {
        // The program's file; OldProgram, a copy's installed before 0.7.11.
        public const string Program = "mosaic.exe";
        public const string OldProgram = "projectb.exe";

        /// <summary>The program in `folder`, by either name; null if there's none.</summary>
        /// <param name="folder">the install's folder</param>
        /// <returns>the program's full path, or null</returns>
        public static string ProgramIn(string folder)
        {
            foreach (string name in new[] { Program, OldProgram })
            {
                string path = System.IO.Path.Combine(folder, name);
                if (File.Exists(path)) return path;
            }
            return null;
        }

        /// <summary>
        /// A copy installed before 0.7.11 (projectb.exe), the new one now in
        /// place beside it (mosaic.exe): the shortcuts that start it (the
        /// Start menu's, a profile's own, the desktop's, those pinned to the
        /// taskbar) changed to start the new one, each kept otherwise as it
        /// was (its taskbar button's ID with it), then the old program's files
        /// deleted (those Windows won't let go of now, as it restarts) and its
        /// App Paths entry. Each as far as it goes: an update never fails for it.
        /// </summary>
        /// <param name="folder">the install's folder</param>
        public static void MoveOver(string folder)
        {
            string old = System.IO.Path.Combine(folder, OldProgram);
            string now = System.IO.Path.Combine(folder, Program);
            // (Firefox's installer may have taken the old program away
            // already, as one the last install put there: what names it is
            // still changed.)
            if (!File.Exists(now)) return;
            var places = new List<string>
            {
                Environment.GetFolderPath(Environment.SpecialFolder.StartMenu),
                Environment.GetFolderPath(Environment.SpecialFolder.CommonStartMenu),
                Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
                Environment.GetFolderPath(Environment.SpecialFolder.CommonDesktopDirectory),
                System.IO.Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), @"Microsoft\Internet Explorer\Quick Launch"),
            };
            foreach (string place in places)
            {
                if (string.IsNullOrEmpty(place) || !Directory.Exists(place)) continue;
                IEnumerable<string> links;
                try
                {
                    links = Directory.EnumerateFiles(place, "*.lnk", SearchOption.AllDirectories).ToList();
                }
                catch (Exception)
                {
                    continue;
                }
                foreach (string link in links) Shortcuts.Retarget(link, old, now);
            }
            foreach (string file in new[] { old, System.IO.Path.Combine(folder, "projectb.VisualElementsManifest.xml"), System.IO.Path.Combine(folder, "uninstall", "projectb-uninstall.exe") })
            {
                try
                {
                    if (File.Exists(file)) File.Delete(file);
                }
                catch (Exception)
                {
                    MoveFileEx(file, null, 4 /* MOVEFILE_DELAY_UNTIL_REBOOT */);
                }
            }
            foreach (var hive in new[] { RegistryHive.LocalMachine, RegistryHive.CurrentUser })
            {
                try
                {
                    using (var root = RegistryKey.OpenBaseKey(hive, RegistryView.Registry64))
                    using (var paths = root.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\App Paths", true))
                    {
                        if (paths == null) continue;
                        using (var entry = paths.OpenSubKey(OldProgram))
                        {
                            string target = (((entry == null ? null : entry.GetValue("")) as string) ?? "").Trim('"');
                            if (!string.Equals(target, old, StringComparison.OrdinalIgnoreCase)) continue;
                        }
                        paths.DeleteSubKeyTree(OldProgram, false);
                    }
                }
                catch (Exception)
                {
                    // (Not ours to change, this account's: left.)
                }
            }
        }

        /// <summary>
        /// Moves or renames a file; with no new name and
        /// MOVEFILE_DELAY_UNTIL_REBOOT, deletes it as Windows restarts.
        /// </summary>
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        static extern bool MoveFileEx(string existing, string replacement, int flags);

        /// <summary>
        /// Program Files; for an account that can't have an administrator's
        /// permission, its own programs' folder, as Firefox's own installer
        /// does.
        /// </summary>
        public static string DefaultFolder
        {
            get
            {
                if (!CanElevate()) return System.IO.Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "Mosaic Browser");
                return System.IO.Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Mosaic Browser");
            }
        }

        /// <summary>
        /// The folder of an installed Mosaic Browser (Windows' list of installed
        /// apps, as its installer writes it), or null.
        /// </summary>
        /// <returns>the folder (no backslash at its end); null if there's none</returns>
        public static string Find()
        {
            foreach (var hive in new[] { RegistryHive.CurrentUser, RegistryHive.LocalMachine })
            {
                foreach (var view in new[] { RegistryView.Registry64, RegistryView.Registry32 })
                {
                    try
                    {
                        using (var root = RegistryKey.OpenBaseKey(hive, view))
                        using (var apps = root.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall"))
                        {
                            if (apps == null) continue;
                            foreach (string name in apps.GetSubKeyNames())
                            {
                                using (var app = apps.OpenSubKey(name))
                                {
                                    if (app == null) continue;
                                    // (Named Mosaic Browser, or, installed before
                                    // the name changed, Project B.)
                                    string shown = app.GetValue("DisplayName") as string;
                                    if (shown == null) continue;
                                    if (!shown.StartsWith("Mosaic Browser", StringComparison.OrdinalIgnoreCase) && !shown.StartsWith("Project B", StringComparison.OrdinalIgnoreCase)) continue;
                                    string place = ((app.GetValue("InstallLocation") as string) ?? "").Trim().Trim('"');
                                    if (place.Length > 0 && ProgramIn(place) != null) return place.TrimEnd('\\');
                                }
                            }
                        }
                    }
                    catch (Exception)
                    {
                        // (A key that can't be read: not ours.)
                    }
                }
            }
            return null;
        }

        /// <summary>Whether Mosaic Browser's running from `folder`.</summary>
        /// <param name="folder">the install's folder</param>
        /// <returns>true if a process of its program's there is running</returns>
        public static bool IsRunning(string folder)
        {
            foreach (var process in Process.GetProcessesByName("mosaic").Concat(Process.GetProcessesByName("projectb")))
            {
                try
                {
                    string at = System.IO.Path.GetDirectoryName(process.MainModule.FileName);
                    if (string.Equals(at.TrimEnd('\\'), folder.TrimEnd('\\'), StringComparison.OrdinalIgnoreCase)) return true;
                }
                catch (Exception)
                {
                    // (Another user's, or one we can't look at: not ours to wait for.)
                }
                finally
                {
                    process.Dispose();
                }
            }
            return false;
        }

        /// <summary>Waits for it to have closed, at most `wait`; whether it has.</summary>
        /// <param name="folder">the install's folder</param>
        /// <param name="wait">the longest to wait</param>
        /// <returns>true once it's closed; false if it's still running after `wait`</returns>
        public static bool WaitClosed(string folder, TimeSpan wait)
        {
            var until = DateTime.UtcNow + wait;
            while (IsRunning(folder))
            {
                if (DateTime.UtcNow > until) return false;
                Thread.Sleep(300);
            }
            return true;
        }

        /// <summary>How much is in `folder` (its files' sizes), now.</summary>
        /// <param name="folder">the folder, counted with the folders in it</param>
        /// <returns>the bytes in it; 0 if it isn't there</returns>
        public static long SizeOf(string folder)
        {
            long total = 0;
            try
            {
                if (!Directory.Exists(folder)) return 0;
                foreach (string file in Directory.EnumerateFiles(folder, "*", SearchOption.AllDirectories))
                {
                    try { total += new FileInfo(file).Length; } catch (IOException) { }
                }
            }
            catch (Exception)
            {
                // (A folder changing as it's counted: what's counted so far.)
            }
            return total;
        }

        /// <summary>
        /// Firefox's installer's settings, as its silent install reads them.
        /// Updating: no shortcuts made again (those there stay). Never pinned
        /// to the taskbar: Windows lets an installer do that only on builds
        /// before Windows 10's 19045.3996 and Windows 11's 22621.2361 (its
        /// GetPinningSupportedByWindowsVersionWithoutSystemPopup), and on newer
        /// ones only through an API Microsoft unlocks for each publisher, which
        /// Mosaic Browser hasn't been given yet. So it isn't offered.
        /// </summary>
        /// <param name="folder">the folder to install in</param>
        /// <param name="desktop">whether a desktop shortcut's wanted</param>
        /// <param name="updating">whether it goes over a copy that's installed</param>
        /// <returns>the settings file's text (an .ini's)</returns>
        public static string Settings(string folder, bool desktop, bool updating)
        {
            var text = new StringBuilder();
            text.Append("[Install]\r\n");
            text.Append("InstallDirectoryPath=").Append(folder).Append("\r\n");
            text.Append("DesktopShortcut=").Append(!updating && desktop ? "true" : "false").Append("\r\n");
            text.Append("StartMenuShortcut=").Append(updating ? "false" : "true").Append("\r\n");
            text.Append("TaskbarShortcut=false\r\n");
            text.Append("PrivateBrowsingShortcut=false\r\n");
            text.Append("MaintenanceService=false\r\n");
            text.Append("RegisterDefaultAgent=false\r\n");
            // (Ours: the version Installed apps shows, patches/browser-installer-windows-nsis-installer.nsi.patch.)
            if (About.Version.Length > 0) text.Append("DisplayVersion=").Append(About.Version).Append("\r\n");
            return text.ToString();
        }

        /// <summary>
        /// Whether Firefox's installer did its work in `folder`: it starts its
        /// log there (install.log) once it has the folder (an administrator's
        /// permission refused, it stops before), and what it couldn't replace
        /// (open in another Windows account, say) waits for Windows to restart
        /// as mosaic.exe.moz-upgrade. Its exit code can't tell: the archive
        /// it comes in (7-Zip's) always ends with 0.
        /// "done", "restart", "refused" (it never began) or "stopped" (it
        /// began, and left no program).
        /// </summary>
        /// <param name="folder">the folder it was to install in</param>
        /// <param name="ranAt">when it was started (UTC)</param>
        /// <param name="logBefore">when its log was last written before that (LogWritten)</param>
        /// <returns>"done", "restart", "refused" or "stopped"</returns>
        public static string Outcome(string folder, DateTime ranAt, DateTime? logBefore)
        {
            if (File.Exists(System.IO.Path.Combine(folder, Program + ".moz-upgrade"))) return "restart";
            DateTime? written = LogWritten(folder);
            if (!written.HasValue || written == logBefore || written.Value < ranAt.AddSeconds(-2)) return "refused";
            return File.Exists(System.IO.Path.Combine(folder, Program)) ? "done" : "stopped";
        }

        /// <summary>
        /// When Firefox's installer last wrote its log (install.log) in `folder`.
        /// </summary>
        /// <param name="folder">the install's folder</param>
        /// <returns>the time (UTC); null if there's no log there</returns>
        public static DateTime? LogWritten(string folder)
        {
            string log = System.IO.Path.Combine(folder, "install.log");
            return File.Exists(log) ? File.GetLastWriteTimeUtc(log) : (DateTime?)null;
        }

        /// <summary>
        /// Whether this Windows account can be given an administrator's
        /// rights (an administrator's, its rights held back until Windows
        /// asks): a standard account can't, without someone else's password.
        /// </summary>
        /// <returns>false for a standard account; true for any other, or in doubt</returns>
        public static bool CanElevate()
        {
            try
            {
                using (var identity = WindowsIdentity.GetCurrent())
                {
                    if (new WindowsPrincipal(identity).IsInRole(WindowsBuiltInRole.Administrator)) return true;
                    int type, size;
                    // (TokenElevationTypeDefault, 1, for an account that isn't an administrator's.)
                    return GetTokenInformation(identity.Token, TokenElevationType, out type, sizeof(int), out size) && type != 1;
                }
            }
            catch (Exception)
            {
                return true;
            }
        }

        const int TokenElevationType = 18;

        /// <summary>Reads one piece of information about an access token.</summary>
        [DllImport("advapi32.dll", SetLastError = true)]
        static extern bool GetTokenInformation(IntPtr token, int infoClass, out int info, int length, out int returned);

        /// <summary>
        /// Firefox's installer, run silently with `settings` (an .ini file):
        /// its exit code. It asks Windows for an administrator's permission
        /// itself, where the folder needs it.
        /// </summary>
        /// <param name="installer">the installer's file</param>
        /// <param name="settings">the settings' file</param>
        /// <returns>the installer's exit code, once it's ended</returns>
        public static int Run(string installer, string settings)
        {
            var start = new ProcessStartInfo(installer, "/INI=\"" + settings + "\"");
            start.UseShellExecute = true;
            start.WorkingDirectory = System.IO.Path.GetDirectoryName(installer);
            try
            {
                using (var process = Process.Start(start))
                {
                    process.WaitForExit();
                    return process.ExitCode;
                }
            }
            catch (System.ComponentModel.Win32Exception error)
            {
                if (error.NativeErrorCode == 1223) throw Refused();
                throw;
            }
        }

        public const string RefusedTitle = "Windows didn’t give permission";

        /// <summary>The problem told when Windows' permission wasn't given.</summary>
        /// <returns>the problem, for the caller to throw</returns>
        public static SetupException Refused()
        {
            return new SetupException(RefusedTitle, "Installing there needs an administrator’s permission, which wasn’t given. Try again, or choose a folder of your own under Options.");
        }

        /// <summary>Mosaic Browser started from `folder`.</summary>
        /// <param name="folder">the install's folder</param>
        public static void Launch(string folder)
        {
            var start = new ProcessStartInfo(ProgramIn(folder) ?? System.IO.Path.Combine(folder, Program));
            start.UseShellExecute = true;
            start.WorkingDirectory = folder;
            Process.Start(start);
        }
    }

    /// <summary>
    /// The browser's colours: its pages' light and dark (ui/pages/*.css), and
    /// its default accent (modules/Accent.sys.mjs: blue).
    /// </summary>
    static class Palette
    {
        static readonly string[,] Light =
        {
            { "Bg", "#FFFFFF" }, { "Card", "#F7F8FA" }, { "Field", "#FFFFFF" }, { "Text", "#1F1F1F" }, { "Muted", "#6B7078" },
            { "Line", "#1A000000" }, { "Hover", "#0D000000" }, { "Press", "#17000000" }, { "Track", "#29000000" },
            { "Accent", "#2F6FDE" }, { "OnAccent", "#FFFFFF" }, { "AccentSoft", "#262F6FDE" },
            { "Danger", "#C5221F" }, { "OnDanger", "#FFFFFF" }, { "DangerSoft", "#1FC5221F" }, { "Backdrop", "#DADDE3" },
        };

        static readonly string[,] Dark =
        {
            { "Bg", "#2A2A2E" }, { "Card", "#323237" }, { "Field", "#1F1F22" }, { "Text", "#E8E8EA" }, { "Muted", "#A0A0A8" },
            { "Line", "#17FFFFFF" }, { "Hover", "#0FFFFFFF" }, { "Press", "#1CFFFFFF" }, { "Track", "#2EFFFFFF" },
            { "Accent", "#6EA1FF" }, { "OnAccent", "#10213F" }, { "AccentSoft", "#336EA1FF" },
            { "Danger", "#FF7D75" }, { "OnDanger", "#3B0A07" }, { "DangerSoft", "#29FF7D75" }, { "Backdrop", "#141417" },
        };

        /// <summary>Whether Windows' apps are dark (Settings, Personalization, Colors).</summary>
        /// <returns>true if they're dark; false if light, or if it can't be told</returns>
        public static bool WindowsIsDark()
        {
            try
            {
                using (var key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize"))
                {
                    object light = key == null ? null : key.GetValue("AppsUseLightTheme");
                    return light is int && (int)light == 0;
                }
            }
            catch (Exception)
            {
                return false;
            }
        }

        /// <summary>
        /// The light or dark colours put in `root`'s resources, each a brush
        /// by its name ("Bg", "Accent"...), for Setup.xaml to draw with.
        /// </summary>
        /// <param name="root">the element whose resources take them</param>
        /// <param name="dark">whether the dark ones, not the light</param>
        public static void Apply(FrameworkElement root, bool dark)
        {
            var colors = dark ? Dark : Light;
            for (int i = 0; i < colors.GetLength(0); i++)
            {
                var brush = new SolidColorBrush((Color)ColorConverter.ConvertFromString(colors[i, 1]));
                brush.Freeze();
                root.Resources[colors[i, 0]] = brush;
            }
        }
    }

    /// <summary>
    /// The window's contents (Setup.xaml) and its screens, apart from the
    /// window: what Snapshots draws, too.
    /// </summary>
    sealed class SetupView
    {
        public readonly Border Root;
        public readonly bool Dark;
        static ImageSource logo;

        /// <summary>
        /// The contents loaded from Setup.xaml, in the light or dark colours,
        /// with the logo and the line of versions in place.
        /// </summary>
        /// <param name="dark">whether in the dark colours</param>
        public SetupView(bool dark)
        {
            Dark = dark;
            using (var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("Setup.xaml"))
            {
                Root = (Border)XamlReader.Load(stream);
            }
            Palette.Apply(Root, dark);
            foreach (string name in new[] { "WelcomeLogo", "ProgressLogo", "UninstallLogo" }) Part<Image>(name).Source = Logo;
            Part<TextBlock>("VersionText").Text = "Version " + About.Version + " · Firefox " + About.Firefox;
        }

        /// <summary>The browser's logo (logo.png, inside this program), loaded once.</summary>
        public static ImageSource Logo
        {
            get
            {
                if (logo == null)
                {
                    var image = new BitmapImage();
                    using (var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("logo.png"))
                    {
                        image.BeginInit();
                        image.CacheOption = BitmapCacheOption.OnLoad;
                        image.StreamSource = stream;
                        image.EndInit();
                    }
                    image.Freeze();
                    logo = image;
                }
                return logo;
            }
        }

        /// <summary>One part of the contents, by the name Setup.xaml gives it.</summary>
        /// <typeparam name="T">what kind of part it is</typeparam>
        /// <param name="name">the part's name (its x:Name)</param>
        /// <returns>the part; null if there's none of that name</returns>
        public T Part<T>(string name) where T : class
        {
            return (T)Root.FindName(name);
        }

        public static readonly string[] Screens = { "Welcome", "Uninstall", "Progress", "Done", "Problem" };

        /// <summary>
        /// One screen shown: "Welcome", "Uninstall", "Progress", "Done" or
        /// "Problem". (Uninstalling, the main button is red.)
        /// </summary>
        /// <param name="screen">the screen's name</param>
        public void Show(string screen)
        {
            Part<Button>("PrimaryAction").Style = (Style)Root.Resources[screen == "Uninstall" ? "DangerButton" : "PrimaryButton"];
            foreach (string name in Screens)
            {
                var part = Part<FrameworkElement>(name + "Screen");
                bool shown = name == screen;
                if (shown && part.Visibility != Visibility.Visible)
                {
                    part.Opacity = 0;
                    part.Visibility = Visibility.Visible;
                    part.BeginAnimation(UIElement.OpacityProperty, new DoubleAnimation(1, TimeSpan.FromMilliseconds(180)));
                }
                else if (!shown)
                {
                    part.Visibility = Visibility.Collapsed;
                }
            }
            Part<FrameworkElement>("OptionsButton").Visibility = screen == "Welcome" ? Visibility.Visible : Visibility.Collapsed;
            if (screen == "Progress" || screen == "Done" || screen == "Problem")
            {
                Announce(screen + "Title");
                Announce(screen + "Detail");
            }
        }

        /// <summary>The footer's buttons: the main one, and another (null: none).</summary>
        /// <param name="primary">the main button's text; null for no main button</param>
        /// <param name="secondary">the other button's text; null for no other</param>
        public void Actions(string primary, string secondary)
        {
            var main = Part<Button>("PrimaryAction");
            var other = Part<Button>("SecondaryAction");
            main.Content = primary ?? "";
            main.Visibility = primary == null ? Visibility.Collapsed : Visibility.Visible;
            other.Content = secondary ?? "";
            other.Visibility = secondary == null ? Visibility.Collapsed : Visibility.Visible;
        }

        /// <summary>The options shown, or not. (Shown, the big logo makes room for them.)</summary>
        /// <param name="shown">whether they're shown</param>
        public void Options(bool shown)
        {
            Part<FrameworkElement>("OptionsCard").Visibility = shown ? Visibility.Visible : Visibility.Collapsed;
            Part<FrameworkElement>("WelcomeLogo").Visibility = shown ? Visibility.Collapsed : Visibility.Visible;
            Part<FrameworkElement>("WelcomeTitle").Margin = new Thickness(0, shown ? 0 : 18, 0, 0);
            Part<TextBlock>("OptionsLabel").Text = shown ? "Hide options" : "Options";
            Part<RotateTransform>("OptionsTurn").Angle = shown ? 180 : 0;
        }

        /// <summary>
        /// The Problem screen shown, with its heading and what to do: its mark
        /// in the accent if it's asking for something, in red if something's
        /// wrong.
        /// </summary>
        /// <param name="title">the heading</param>
        /// <param name="detail">what happened and what to do about it</param>
        /// <param name="asking">whether it's something to do first, not something wrong</param>
        public void Problem(string title, string detail, bool asking)
        {
            Part<TextBlock>("ProblemTitle").Text = title;
            Part<TextBlock>("ProblemDetail").Text = detail;
            // (Something to do first, not something wrong: the accent.)
            Part<Ellipse>("ProblemDisc").SetResourceReference(Shape.FillProperty, asking ? "AccentSoft" : "DangerSoft");
            Part<TextBlock>("ProblemMark").SetResourceReference(TextBlock.ForegroundProperty, asking ? "Accent" : "Danger");
            Show("Problem");
        }

        /// <summary>The progress bar at `fraction` (0 to 1).</summary>
        /// <param name="fraction">how far along, kept within 0 and 1</param>
        public void Progress(double fraction)
        {
            Part<ProgressBar>("ProgressBar").Value = Math.Max(0, Math.Min(1, fraction));
        }

        /// <summary>
        /// Told to screen readers (Narrator): the text of `name`, as it's
        /// changed (its LiveSetting, Setup.xaml).
        /// </summary>
        /// <param name="name">the name of the part whose text changed</param>
        public void Announce(string name)
        {
            try
            {
                var element = Part<UIElement>(name);
                var peer = element == null ? null : UIElementAutomationPeer.FromElement(element) ?? UIElementAutomationPeer.CreatePeerForElement(element);
                if (peer != null) peer.RaiseAutomationEvent(AutomationEvents.LiveRegionChanged);
            }
            catch (Exception)
            {
                // (None listening, or not on the screen: nothing to tell.)
            }
        }

        /// <summary>
        /// The uninstaller's first screen: where Mosaic Browser is, and whether
        /// its data can be deleted too (`plan`: what there is of it).
        /// </summary>
        /// <param name="folder">the install's folder</param>
        /// <param name="plan">what was found of its data (null: taken as none)</param>
        public void Uninstalling(string folder, UserData.Plan plan)
        {
            Part<TextBlock>("UninstallDetail").Text = "It’ll be removed from this computer, with its shortcuts.\nInstalled in " + folder;
            var data = Part<CheckBox>("DataSwitch");
            var detail = Part<TextBlock>("DataDetail");
            if (plan != null && plan.Kept != null)
            {
                data.IsChecked = false;
                data.IsEnabled = false;
                detail.Text = plan.Kept;
            }
            else if (plan == null || plan.Profile == null)
            {
                data.IsChecked = false;
                data.IsEnabled = false;
                detail.Text = "No data of this copy’s was found on this computer, so there’s none to delete.";
            }
        }

        /// <summary>The warning under "Also delete my data", while it's on.</summary>
        /// <param name="on">whether "Also delete my data" is on</param>
        public void Warn(bool on)
        {
            Part<FrameworkElement>("DataWarning").Visibility = on ? Visibility.Visible : Visibility.Collapsed;
            // (Room for it: the logo goes.)
            Part<FrameworkElement>("UninstallLogo").Visibility = on ? Visibility.Collapsed : Visibility.Visible;
            Part<FrameworkElement>("UninstallTitle").Margin = new Thickness(0, on ? 0 : 16, 0, 0);
        }
    }

    /// <summary>
    /// A window of ours: the view (Setup.xaml) without Windows' frame, its
    /// own title bar, and the two buttons at its foot.
    /// </summary>
    abstract class FrameWindow : Window
    {
        protected readonly SetupView view;
        protected bool busy;
        protected Action primary;
        protected Action secondary;

        /// <summary>
        /// The window made around a view in Windows' light or dark, in the
        /// middle of the screen: its title bar, its buttons and Esc at work.
        /// </summary>
        /// <param name="title">the window's title, shown in its title bar too</param>
        protected FrameWindow(string title)
        {
            view = new SetupView(Palette.WindowsIsDark());
            Title = title;
            view.Part<TextBlock>("TitleText").Text = title;
            Icon = SetupView.Logo;
            WindowStyle = WindowStyle.None;
            AllowsTransparency = true;
            Background = Brushes.Transparent;
            ResizeMode = ResizeMode.CanMinimize;
            SizeToContent = SizeToContent.WidthAndHeight;
            WindowStartupLocation = WindowStartupLocation.CenterScreen;
            Content = view.Root;
            view.Part<FrameworkElement>("TitleBar").MouseLeftButtonDown += (s, e) => { if (e.ButtonState == MouseButtonState.Pressed) DragMove(); };
            view.Part<Button>("MinimizeButton").Click += (s, e) => { WindowState = WindowState.Minimized; };
            view.Part<Button>("CloseButton").Click += (s, e) => Close();
            view.Part<Button>("PrimaryAction").Click += (s, e) => { if (primary != null) primary(); };
            view.Part<Button>("SecondaryAction").Click += (s, e) => { if (secondary != null) secondary(); };
            Closing += (s, e) => { if (busy) e.Cancel = true; };
            // (Esc: closed, as Cancel or Close would, unless it's busy.)
            PreviewKeyDown += (s, e) => { if (e.Key == Key.Escape && !busy) { e.Handled = true; Close(); } };
        }

        /// <summary>Whether it's at work: while it is, the window can't be closed.</summary>
        /// <param name="on">whether it's at work</param>
        protected void Busy(bool on)
        {
            busy = on;
            view.Part<Button>("CloseButton").IsEnabled = !on;
        }

        /// <summary>
        /// The line under the Progress screen's title (what's being done
        /// now), told to screen readers too.
        /// </summary>
        /// <param name="text">the line's text</param>
        protected void Detail(string text)
        {
            view.Part<TextBlock>("ProgressDetail").Text = text;
            view.Announce("ProgressDetail");
        }
    }

    /// <summary>
    /// The installer's window: Install (or Update, over a copy that's
    /// installed), a few options, the progress, and Open Mosaic Browser.
    /// </summary>
    sealed class SetupWindow : FrameWindow
    {
        readonly Payload payload;
        readonly bool fromBrowser;
        readonly bool updating;
        string folder;
        bool optionsShown;
        bool refused; // (the last try: Windows' permission not given)
        bool restartFirst; // (the last try: done once Windows restarts)

        /// <summary>
        /// The window on its Welcome screen, to install or, where a copy's
        /// installed, update it. Run by the browser's own update, it installs
        /// as soon as it's shown; with no payload, it says so and does nothing.
        /// </summary>
        /// <param name="fromBrowser">whether the browser's own update ran it (--update)</param>
        /// <param name="askedFrom">the folder of the copy that asked (--folder), or null</param>
        public SetupWindow(bool fromBrowser, string askedFrom = null) : base("Mosaic Browser Setup")
        {
            this.fromBrowser = fromBrowser;
            payload = Payload.Open();
            // (Updating from the browser: over the copy that asked, where it
            // has its program, not the first Windows lists; never a fresh
            // install in its place. Audit S043.)
            string installed = fromBrowser && !string.IsNullOrEmpty(askedFrom) && File.Exists(System.IO.Path.Combine(askedFrom, Installation.Program)) ? askedFrom.TrimEnd('\\') : Installation.Find();
            updating = installed != null;
            folder = installed ?? Installation.DefaultFolder;

            view.Part<Button>("OptionsButton").Click += (s, e) => { optionsShown = !optionsShown; view.Options(optionsShown); };
            view.Part<Button>("FolderButton").Click += (s, e) => ChooseFolder();

            Welcome();
            if (payload == null)
            {
                Problem(new SetupException("This installer isn’t whole", "Part of it is missing. Download it again from the project’s releases."), false);
            }
            else if (fromBrowser)
            {
                Loaded += (s, e) => Install();
            }
        }

        /// <summary>
        /// The first screen: Install, or, over a copy that's installed, Update
        /// (and no options: where it goes isn't asked).
        /// </summary>
        void Welcome()
        {
            view.Part<TextBlock>("FolderText").Text = folder;
            if (updating)
            {
                // (Over the copy that's there: where it goes isn't asked.)
                view.Part<TextBlock>("WelcomeTitle").Text = "Update Mosaic Browser";
                view.Part<TextBlock>("VersionText").Text = "Version " + About.Version + " · Firefox " + About.Firefox + "\nOver the copy in " + folder;
                view.Part<FrameworkElement>("OptionsButton").Visibility = Visibility.Collapsed;
            }
            view.Show("Welcome");
            if (updating) view.Part<FrameworkElement>("OptionsButton").Visibility = Visibility.Collapsed;
            view.Actions(updating ? "Update" : "Install", null);
            primary = Install;
            secondary = null;
        }

        /// <summary>
        /// The folder to install in, chosen in Windows' folder picker: Mosaic
        /// Browser goes in a folder of its own name there, unless the one
        /// chosen is named so already.
        /// </summary>
        void ChooseFolder()
        {
            string chosen = FolderPicker.Pick(this, folder);
            if (chosen == null) return;
            // (A folder chosen to put it in: Mosaic Browser in its own, there.)
            if (!string.Equals(System.IO.Path.GetFileName(chosen.TrimEnd('\\')), "Mosaic Browser", StringComparison.OrdinalIgnoreCase))
            {
                chosen = System.IO.Path.Combine(chosen, "Mosaic Browser");
            }
            folder = chosen;
            view.Part<TextBlock>("FolderText").Text = folder;
        }

        /// <summary>
        /// Installs, or updates: Firefox's installer unpacked, checked against
        /// its SHA-256 and run, the bar moving meanwhile. Then the Done screen
        /// (or, run by the browser's update, Mosaic Browser opened), or the
        /// problem there was.
        /// </summary>
        async void Install()
        {
            if (busy || payload == null) return;
            Busy(true);
            refused = false;
            restartFirst = false;
            bool desktop = view.Part<CheckBox>("DesktopSwitch").IsChecked == true;
            view.Part<TextBlock>("ProgressTitle").Text = updating ? "Updating Mosaic Browser" : "Installing Mosaic Browser";
            Detail("Getting ready…");
            view.Progress(0);
            view.Show("Progress");
            view.Actions(null, null);
            string work = System.IO.Path.Combine(System.IO.Path.GetTempPath(), "Mosaic-Setup-" + Guid.NewGuid().ToString("N").Substring(0, 8));
            var ticking = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(100) };
            var held = new List<FileStream>();
            SetupException problem = null;
            try
            {
                // (Updated from the browser, which is closing as this starts:
                // a moment for it to have.)
                if (Installation.IsRunning(folder))
                {
                    Detail("Waiting for Mosaic Browser to close…");
                    string waitFor = folder;
                    var wait = TimeSpan.FromSeconds(fromBrowser ? 30 : 3);
                    if (!await Task.Run(() => Installation.WaitClosed(waitFor, wait)))
                    {
                        throw new SetupException("Close Mosaic Browser to go on", "It’s still open. Close every one of its windows, then try again.");
                    }
                }
                Directory.CreateDirectory(work);
                string installer = System.IO.Path.Combine(work, payload["name"].Length > 0 ? payload["name"] : "setup.exe");
                Detail("Unpacking…");
                await Task.Run(() => payload.ExtractTo(installer));
                string settings = System.IO.Path.Combine(work, "setup.ini");
                string settingsText = Installation.Settings(folder, desktop, updating);
                File.WriteAllText(settings, settingsText, Encoding.Unicode);
                // Both held open, and so unchangeable by anything else, from
                // being checked until Firefox's installer is done with them
                // (it may be given an administrator's rights): the installer
                // checked from what's held.
                held.Add(new FileStream(installer, FileMode.Open, FileAccess.Read, FileShare.Read));
                held.Add(new FileStream(settings, FileMode.Open, FileAccess.Read, FileShare.Read));
                // (Its settings read back from what's held: as written, or not
                // run at all. Audit S044.)
                using (var reader = new StreamReader(held[1], Encoding.Unicode, true, 4096, true))
                {
                    if (reader.ReadToEnd() != settingsText) throw new SetupException("This installer is damaged", "Its settings were changed as it ran. Try again.");
                }
                held[1].Position = 0;
                string sha = await Task.Run(() => Payload.Sha256Of(held[0]));
                if (!string.Equals(sha, payload["sha256"], StringComparison.OrdinalIgnoreCase))
                {
                    throw new SetupException("This installer is damaged", "It isn’t what it was when it was made. Download it again from the project’s releases.");
                }

                // The bar: a fresh install by what's been copied (its size
                // is known); an update, which copies over what's there, by
                // time, as it usually takes.
                long total = 0;
                long.TryParse(payload["bytes"], out total);
                long before = updating ? 0 : Installation.SizeOf(folder);
                var started = DateTime.UtcNow;
                double shown = 0;
                string into = folder;
                ticking.Tick += (s, e) =>
                {
                    double seconds = (DateTime.UtcNow - started).TotalSeconds;
                    double target;
                    if (updating || total <= 0)
                    {
                        target = 0.95 * (1 - Math.Exp(-seconds / 14));
                    }
                    else
                    {
                        double copied = (Installation.SizeOf(into) - before) / (double)total;
                        target = Math.Max(Math.Min(0.12, seconds / 20 * 0.12), Math.Min(0.97, copied));
                    }
                    shown += (target - shown) * 0.3;
                    view.Progress(shown);
                };
                ticking.Start();
                Detail(updating ? "Putting the new version in place…" : "Copying Mosaic Browser…");
                DateTime? logBefore = Installation.LogWritten(folder);
                var ranAt = DateTime.UtcNow;
                int code = await Task.Run(() => Installation.Run(installer, settings));
                ticking.Stop();
                string outcome = code != 0 ? "stopped" : Installation.Outcome(folder, ranAt, logBefore);
                if (outcome == "restart")
                {
                    restartFirst = true;
                    throw new SetupException("Restart your computer to finish",
                        "Some of Mosaic Browser’s files were in use (open in another Windows account, perhaps), so Windows puts the new version in place as it restarts. Until then, Mosaic Browser can’t be opened.");
                }
                if (outcome != "done")
                {
                    refused = outcome == "refused";
                    if (refused && !updating) throw Installation.Refused();
                    throw new SetupException(updating ? "Mosaic Browser couldn’t be updated" : "Mosaic Browser couldn’t be installed",
                        refused
                            ? "Nothing was changed: the installer stopped before it began, most likely because Windows asked for an administrator’s permission and it wasn’t given. Try again, and allow it when Windows asks."
                            : code != 0 ? "The installer stopped before it was done (code " + code + "). Try again." : "The installer stopped before it was done. Try again.");
                }
                // (A copy from before 0.7.11, projectb.exe: what still names it, moved over.)
                await Task.Run(() => Installation.MoveOver(folder));
                view.Progress(1);
                await Task.Delay(400);
            }
            catch (SetupException error)
            {
                problem = error;
                if (error.Title == Installation.RefusedTitle) refused = true;
            }
            catch (Exception error)
            {
                problem = new SetupException(updating ? "Mosaic Browser couldn’t be updated" : "Mosaic Browser couldn’t be installed", error.Message);
            }
            finally
            {
                ticking.Stop();
                foreach (var file in held) file.Dispose();
                try { if (Directory.Exists(work)) Directory.Delete(work, true); } catch (Exception) { }
                Busy(false);
            }
            if (problem != null)
            {
                Problem(problem, problem.Title.StartsWith("Close Mosaic Browser", StringComparison.Ordinal));
                return;
            }
            if (fromBrowser)
            {
                Open();
                return;
            }
            view.Part<TextBlock>("DoneTitle").Text = updating ? "Mosaic Browser is up to date" : "Mosaic Browser is ready";
            view.Part<TextBlock>("DoneDetail").Text = updating
                ? "Version " + About.Version + " is installed."
                : desktop ? "Find it in the Start menu, and on your desktop." : "Find it in the Start menu.";
            view.Show("Done");
            view.Actions("Open Mosaic Browser", "Close");
            primary = Open;
            secondary = Close;
        }

        /// <summary>
        /// A problem shown, with what can be done about it: Try again (and
        /// Close, or, where a new install wasn't given Windows' permission,
        /// Choose another folder); only Close with no payload, or with a
        /// restart to wait for.
        /// </summary>
        /// <param name="problem">the problem: its heading, and what to do</param>
        /// <param name="asking">whether it's something to do first, not something wrong</param>
        void Problem(SetupException problem, bool asking)
        {
            view.Problem(problem.Title, problem.Message, asking || restartFirst);
            if (payload == null || restartFirst)
            {
                view.Actions("Close", null);
                primary = Close;
                secondary = null;
                return;
            }
            // (Not let into the folder: another can be chosen, the options
            // shown for it; the window's own close is still there.)
            if (refused && !updating)
            {
                view.Actions("Try again", "Choose another folder");
                primary = Install;
                secondary = () =>
                {
                    Welcome();
                    optionsShown = true;
                    view.Options(true);
                };
                return;
            }
            view.Actions("Try again", "Close");
            primary = Install;
            secondary = Close;
        }

        /// <summary>
        /// Mosaic Browser started and this window closed; the problem shown
        /// if it didn't start.
        /// </summary>
        void Open()
        {
            try
            {
                Installation.Launch(folder);
            }
            catch (Exception error)
            {
                Problem(new SetupException("Mosaic Browser didn’t start", error.Message), false);
                return;
            }
            Close();
        }
    }

    /// <summary>
    /// Windows' own folder picker (its file dialog, choosing folders), as
    /// WPF has none of its own here.
    /// </summary>
    static class FolderPicker
    {
        /// <summary>Windows' file dialog for opening (its COM class).</summary>
        [ComImport, Guid("DC1C5A9C-E88A-4DDE-A5A1-60F82A20AEF7")]
        class FileOpenDialog { }

        /// <summary>Windows' IFileDialog: its methods, in Windows' own order.</summary>
        [ComImport, Guid("42f85136-db7e-439c-85f1-e4075d135fc8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        interface IFileDialog
        {
            [PreserveSig] int Show(IntPtr parent);
            void SetFileTypes(uint count, IntPtr filters);
            void SetFileTypeIndex(uint index);
            void GetFileTypeIndex(out uint index);
            void Advise(IntPtr events, out uint cookie);
            void Unadvise(uint cookie);
            void SetOptions(uint options);
            void GetOptions(out uint options);
            void SetDefaultFolder(IShellItem item);
            void SetFolder(IShellItem item);
            void GetFolder(out IShellItem item);
            void GetCurrentSelection(out IShellItem item);
            void SetFileName([MarshalAs(UnmanagedType.LPWStr)] string name);
            void GetFileName([MarshalAs(UnmanagedType.LPWStr)] out string name);
            void SetTitle([MarshalAs(UnmanagedType.LPWStr)] string title);
            void SetOkButtonLabel([MarshalAs(UnmanagedType.LPWStr)] string text);
            void SetFileNameLabel([MarshalAs(UnmanagedType.LPWStr)] string label);
            void GetResult(out IShellItem item);
            void AddPlace(IShellItem item, int place);
            void SetDefaultExtension([MarshalAs(UnmanagedType.LPWStr)] string extension);
            void Close(int result);
            void SetClientGuid(ref Guid guid);
            void ClearClientData();
            void SetFilter(IntPtr filter);
        }

        /// <summary>
        /// Windows' IShellItem (a file or folder, as the shell has it): its
        /// methods, in Windows' own order.
        /// </summary>
        [ComImport, Guid("43826d1e-e718-42ee-bc55-a1e261c37bfe"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        interface IShellItem
        {
            void BindToHandler(IntPtr context, ref Guid handler, ref Guid iid, out IntPtr result);
            void GetParent(out IShellItem parent);
            void GetDisplayName(uint form, [MarshalAs(UnmanagedType.LPWStr)] out string name);
            void GetAttributes(uint mask, out uint attributes);
            void Compare(IShellItem other, uint hint, out int order);
        }

        /// <summary>Makes a shell item from a path.</summary>
        [DllImport("shell32.dll", CharSet = CharSet.Unicode, PreserveSig = false)]
        static extern void SHCreateItemFromParsingName([MarshalAs(UnmanagedType.LPWStr)] string path, IntPtr context, [MarshalAs(UnmanagedType.LPStruct)] Guid iid, [MarshalAs(UnmanagedType.Interface)] out IShellItem item);

        const uint PickFolders = 0x20;
        const uint ForceFileSystem = 0x40;
        const uint PathMustExist = 0x800;
        const uint FileSystemPath = 0x80058000;

        /// <summary>A folder chosen, starting at (or near) `start`; null if none was.</summary>
        /// <param name="owner">the window the picker opens over</param>
        /// <param name="start">the folder it opens at, or the nearest above it that's there</param>
        /// <returns>the chosen folder's path; null if it was cancelled, or failed</returns>
        public static string Pick(Window owner, string start)
        {
            var dialog = (IFileDialog)new FileOpenDialog();
            try
            {
                dialog.SetOptions(PickFolders | ForceFileSystem | PathMustExist);
                dialog.SetTitle("Install Mosaic Browser in");
                string near = start;
                while (!string.IsNullOrEmpty(near) && !Directory.Exists(near)) near = System.IO.Path.GetDirectoryName(near);
                if (!string.IsNullOrEmpty(near))
                {
                    IShellItem item;
                    SHCreateItemFromParsingName(near, IntPtr.Zero, typeof(IShellItem).GUID, out item);
                    dialog.SetFolder(item);
                }
                if (dialog.Show(new WindowInteropHelper(owner).Handle) != 0) return null;
                IShellItem result;
                dialog.GetResult(out result);
                string path;
                result.GetDisplayName(FileSystemPath, out path);
                return path;
            }
            catch (COMException)
            {
                return null;
            }
            finally
            {
                Marshal.ReleaseComObject(dialog);
            }
        }
    }

    /// <summary>
    /// Each screen drawn to a picture, light and dark (--render): to see the
    /// window without running it.
    /// </summary>
    static class Snapshots
    {
        /// <summary>
        /// The installer's and the uninstaller's screens, each in light and in
        /// dark, saved as PNGs in `folder` (made if it isn't there).
        /// </summary>
        /// <param name="folder">where the pictures go</param>
        /// <returns>0, the program's exit code</returns>
        public static int Render(string folder)
        {
            Directory.CreateDirectory(folder);
            foreach (bool dark in new[] { false, true })
            {
                string theme = dark ? "dark" : "light";
                Save(Make(dark, v => { v.Show("Welcome"); v.Actions("Install", null); }), folder, theme + "-1-welcome.png");
                Save(Make(dark, v => { v.Show("Welcome"); v.Options(true); v.Part<TextBlock>("FolderText").Text = Installation.DefaultFolder; v.Actions("Install", null); }), folder, theme + "-2-options.png");
                Save(Make(dark, v => { v.Show("Progress"); v.Actions(null, null); v.Part<TextBlock>("ProgressDetail").Text = "Copying Mosaic Browser…"; v.Progress(0.42); }), folder, theme + "-3-progress.png");
                Save(Make(dark, v => { v.Show("Done"); v.Actions("Open Mosaic Browser", "Close"); }), folder, theme + "-4-done.png");
                Save(Make(dark, v => { v.Problem("Close Mosaic Browser to go on", "It’s still open. Close every one of its windows, then try again.", true); v.Actions("Try again", "Close"); }), folder, theme + "-5-close-first.png");
                Save(Make(dark, v => { v.Problem("Mosaic Browser couldn’t be installed", "The installer stopped before it was done (code 2). If Windows asked for permission, it may not have been given. Try again.", false); v.Actions("Try again", "Close"); }), folder, theme + "-6-problem.png");
                Save(Make(dark, v =>
                {
                    v.Part<TextBlock>("WelcomeTitle").Text = "Update Mosaic Browser";
                    v.Part<TextBlock>("VersionText").Text = "Version " + About.Version + " · Firefox " + About.Firefox + "\nOver the copy in " + Installation.DefaultFolder;
                    v.Show("Welcome");
                    v.Part<FrameworkElement>("OptionsButton").Visibility = Visibility.Collapsed;
                    v.Actions("Update", null);
                }), folder, theme + "-7-update.png");
                var plan = new UserData.Plan { Profile = @"C:\Users\you\AppData\Roaming\Mozilla\Firefox\Profiles\abcd1234.default-release" };
                Save(Make(dark, v => { Uninstall(v); v.Uninstalling(Installation.DefaultFolder, plan); v.Show("Uninstall"); v.Actions("Uninstall", "Cancel"); }), folder, theme + "-8-uninstall.png");
                Save(Make(dark, v => { Uninstall(v); v.Uninstalling(Installation.DefaultFolder, plan); v.Part<CheckBox>("DataSwitch").IsChecked = true; v.Warn(true); v.Show("Uninstall"); v.Actions("Uninstall", "Cancel"); }), folder, theme + "-9-uninstall-data.png");
                Save(Make(dark, v => { Uninstall(v); v.Uninstalling(Installation.DefaultFolder, new UserData.Plan()); v.Show("Uninstall"); v.Actions("Uninstall", "Cancel"); }), folder, theme + "-10-uninstall-no-data.png");
                Save(Make(dark, v => { Uninstall(v); v.Part<TextBlock>("ProgressTitle").Text = "Uninstalling Mosaic Browser"; v.Show("Progress"); v.Actions(null, null); v.Part<TextBlock>("ProgressDetail").Text = "Removing Mosaic Browser…"; v.Progress(0.58); }), folder, theme + "-11-uninstalling.png");
                Save(Make(dark, v => { Uninstall(v); v.Part<TextBlock>("DoneTitle").Text = "Mosaic Browser is uninstalled"; v.Part<TextBlock>("DoneDetail").Text = UninstallWindow.DoneText(true, new List<string>()); v.Show("Done"); v.Actions("Close", null); }), folder, theme + "-12-uninstalled.png");
                Save(Make(dark, v => { Uninstall(v); v.Part<TextBlock>("DoneTitle").Text = "Mosaic Browser is uninstalled"; v.Part<TextBlock>("DoneDetail").Text = UninstallWindow.DoneText(false, null); v.Show("Done"); v.Actions("Close", null); }), folder, theme + "-13-uninstalled-kept.png");
            }
            return 0;
        }

        /// <summary>The view's title bar named as the uninstaller's window is.</summary>
        /// <param name="v">the view</param>
        static void Uninstall(SetupView v)
        {
            v.Part<TextBlock>("TitleText").Text = "Mosaic Browser Uninstall";
        }

        /// <summary>The view, set up by `setUp`, on a backdrop the colour of a desktop.</summary>
        /// <param name="dark">whether in the dark colours</param>
        /// <param name="setUp">what puts the view on the screen to be drawn</param>
        /// <returns>the backdrop with the view on it, laid out to be drawn</returns>
        static FrameworkElement Make(bool dark, Action<SetupView> setUp)
        {
            var view = new SetupView(dark);
            var backdrop = new Grid();
            backdrop.Background = (Brush)view.Root.Resources["Backdrop"];
            backdrop.Children.Add(view.Root);
            backdrop.Measure(new Size(double.PositiveInfinity, double.PositiveInfinity));
            backdrop.Arrange(new Rect(backdrop.DesiredSize));
            backdrop.UpdateLayout();
            setUp(view);
            // (No animations in a picture: each screen at once.)
            foreach (string name in SetupView.Screens)
            {
                var part = view.Part<FrameworkElement>(name + "Screen");
                part.BeginAnimation(UIElement.OpacityProperty, null);
                part.Opacity = 1;
            }
            backdrop.Measure(new Size(double.PositiveInfinity, double.PositiveInfinity));
            backdrop.Arrange(new Rect(backdrop.DesiredSize));
            backdrop.UpdateLayout();
            return backdrop;
        }

        /// <summary>
        /// `element` drawn, at twice its size, to the PNG `name` in `folder`.
        /// </summary>
        /// <param name="element">what's drawn, laid out already</param>
        /// <param name="folder">the folder the picture goes in</param>
        /// <param name="name">the picture's file name</param>
        static void Save(FrameworkElement element, string folder, string name)
        {
            const double scale = 2;
            var size = element.DesiredSize;
            var bitmap = new RenderTargetBitmap((int)(size.Width * scale), (int)(size.Height * scale), 96 * scale, 96 * scale, PixelFormats.Pbgra32);
            bitmap.Render(element);
            var encoder = new PngBitmapEncoder();
            encoder.Frames.Add(BitmapFrame.Create(bitmap));
            using (var file = File.Create(System.IO.Path.Combine(folder, name))) encoder.Save(file);
        }
    }

    /// <summary>
    /// A shortcut (.lnk) changed in place through Windows' own shell link:
    /// loaded, its program and icon changed, saved over itself, with all else
    /// in it (its arguments, its taskbar button's ID) as it was.
    /// </summary>
    static class Shortcuts
    {
        /// <summary>Windows' shell link (its COM class).</summary>
        [ComImport, Guid("00021401-0000-0000-C000-000000000046")]
        class ShellLink
        {
        }

        /// <summary>Windows' IShellLinkW: its methods, in Windows' own order.</summary>
        [ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("000214F9-0000-0000-C000-000000000046")]
        interface IShellLinkW
        {
            void GetPath([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder file, int size, IntPtr data, uint flags);
            void GetIDList(out IntPtr list);
            void SetIDList(IntPtr list);
            void GetDescription([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder name, int size);
            void SetDescription([MarshalAs(UnmanagedType.LPWStr)] string name);
            void GetWorkingDirectory([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder dir, int size);
            void SetWorkingDirectory([MarshalAs(UnmanagedType.LPWStr)] string dir);
            void GetArguments([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder args, int size);
            void SetArguments([MarshalAs(UnmanagedType.LPWStr)] string args);
            void GetHotkey(out short key);
            void SetHotkey(short key);
            void GetShowCmd(out int show);
            void SetShowCmd(int show);
            void GetIconLocation([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder path, int size, out int index);
            void SetIconLocation([MarshalAs(UnmanagedType.LPWStr)] string path, int index);
            void SetRelativePath([MarshalAs(UnmanagedType.LPWStr)] string path, uint reserved);
            void Resolve(IntPtr window, uint flags);
            void SetPath([MarshalAs(UnmanagedType.LPWStr)] string file);
        }

        const uint SLGP_RAWPATH = 0x4;
        const int STGM_READWRITE = 0x2;

        /// <summary>
        /// `link` changed to start `now` where it starts `old` (and its icon,
        /// where it's `old`'s). Whether it was.
        /// </summary>
        /// <param name="link">the shortcut's file</param>
        /// <param name="old">the program it's looked at for, by its full path</param>
        /// <param name="now">the program it's to start instead, by its full path</param>
        /// <returns>true if it was changed; false if it starts another, or couldn't be</returns>
        public static bool Retarget(string link, string old, string now)
        {
            object shell = null;
            try
            {
                shell = new ShellLink();
                var file = (System.Runtime.InteropServices.ComTypes.IPersistFile)shell;
                file.Load(link, STGM_READWRITE);
                var item = (IShellLinkW)shell;
                var target = new StringBuilder(1024);
                item.GetPath(target, target.Capacity, IntPtr.Zero, SLGP_RAWPATH);
                if (!string.Equals(target.ToString(), old, StringComparison.OrdinalIgnoreCase)) return false;
                var icon = new StringBuilder(1024);
                int index;
                item.GetIconLocation(icon, icon.Capacity, out index);
                item.SetPath(now);
                if (string.Equals(icon.ToString(), old, StringComparison.OrdinalIgnoreCase)) item.SetIconLocation(now, index);
                file.Save(null, true);
                return true;
            }
            catch (Exception)
            {
                return false;
            }
            finally
            {
                if (shell != null) Marshal.FinalReleaseComObject(shell);
            }
        }
    }
}
