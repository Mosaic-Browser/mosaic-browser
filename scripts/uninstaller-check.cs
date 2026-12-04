/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The uninstaller's deleting, checked without uninstalling anything: what
// "Also delete my data" does (mosaic/installer/Uninstall.cs: UserData's
// Delete, and ByHandle, which it deletes and rewrites through), run on
// stand-ins it makes for itself.
//
// Compiled with the installer's own sources into a program of its own, and
// run, by scripts/build.js (uninstallerChecked): as a package is made, and
// by `npm run uninstaller-check`. It needs no administrator's rights: how
// the uninstaller goes about it with them (`strict`) is asked for here by
// name.
//
// Everything it makes and deletes is in a folder of its own, made new in the
// folder its command line gives; but for one empty-but-for-a-file folder in
// the temporary folder, named as a profile's crash reports are, by a name
// only this run has. It reads nothing of Firefox's or the browser's own
// (FindIn is given its stand-ins, never Find), and no Windows Hello key.
//
// Each check prints "ok" or "not ok" and why; the exit code is how many
// weren't ok.

using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using Microsoft.Win32.SafeHandles;

namespace Mosaic.Setup
{
    /// <summary>The checks of the uninstaller's deleting, and what they make to run on.</summary>
    static class UninstallerCheck
    {
        const string Hash = "A1B2C3D4E5F60718";
        const string Other = "FFFFFFFFFFFFFFFF";
        const ByHandle.Outcome Gone = ByHandle.Outcome.Gone, Link = ByHandle.Outcome.Link, Left = ByHandle.Outcome.Left;

        static string work;
        static string tag;
        static int made;
        static int notOk;
        static int ran;

        /// <summary>The checks run, in a new folder in the one given.</summary>
        /// <param name="args">the folder to work in</param>
        /// <returns>how many weren't ok (2: no folder given)</returns>
        static int Main(string[] args)
        {
            Console.OutputEncoding = new UTF8Encoding(false);
            if (args.Length != 1 || !Directory.Exists(args[0]))
            {
                Console.Error.WriteLine("uninstaller-check <a folder to work in>");
                return 2;
            }
            tag = Guid.NewGuid().ToString("N").Substring(0, 8);
            work = Path.Combine(Path.GetFullPath(args[0]), "uninstaller-check-" + tag);
            Directory.CreateDirectory(work);
            // (Run from a folder of its own, which is to stay empty: a file
            // put in place by a lone name mustn't land where the program
            // happens to run from.)
            string from = Fresh("run-from");
            Environment.CurrentDirectory = from;
            try
            {
                Check("a folder goes whole: read-only, hidden and system files, a read-only folder, an empty one, names in other scripts, a path past 260 letters, 3,000 files in one folder; the same deleted Windows' older way; one that isn't there is gone already", Whole);
                Check("links in a folder go, not what they lead to: a junction, symbolic links (where they can be made), another name of a read-only file elsewhere (still there after, still read-only); a folder that's a junction itself goes alone", Links);
                Check("a file held open is left, and what it's in, and goes once it isn't held; one held by a program that lets it be deleted goes at once", Held);
                Check("a folder deeper than it goes is left, with those it's in; the rest goes", Deep);
                Check("a file, an empty folder: deleted as that kind only (a folder where a file's meant is left alone, and a file where a folder is; a folder with something in it isn't an empty one)", Kinds);
                Check("with an administrator's strictness, a link on the way: nothing deleted, read or written past it; without the link, as ever, whatever the letters' case; without the strictness, gone through as a path is", Strict);
                Check("a folder turned into a link once it's open isn't looked through: nothing listed from it, nothing opened from it", Turned);
                Check("links put in a folder's place while it's deleted (by another thread, as fast as it can), in it and on the way to it: nothing outside it is touched", Swapped);
                Check("a list written whole, in place of the old one, nothing left beside it; a read-only one or one held open is as it was; read back as it's written, with a byte order mark or none", Lists);
                Check("everything an install keeps, deleted (stand-ins for Firefox's folders): its profile, its cache, its background task's, its group's other profile, their database and picture, its crash reports; another install's and the lists' other entries as they were; with a link on the way and the strictness, none of it touched and all of it said to be left", Everything);
                Check("nothing was put in the folder the program runs from", () =>
                {
                    Expect(Directory.GetFileSystemEntries(from).Length == 0, string.Join(", ", Directory.GetFileSystemEntries(from)));
                    return null;
                });
            }
            finally
            {
                Environment.CurrentDirectory = Path.GetDirectoryName(work);
                new ByHandle(false).DeleteTree(work);
                try { new ByHandle(false).DeleteTree(Path.Combine(Path.GetTempPath(), "mosaic-minidumps-one-" + tag + ".default-release")); } catch (Exception) { }
            }
            Console.WriteLine(notOk == 0 ? "\nAll " + ran + " ok" : "\n" + notOk + " of " + ran + " not ok");
            return notOk;
        }

        /// <summary>One check run, and said ok or not.</summary>
        /// <param name="title">what it checks</param>
        /// <param name="body">the check: it throws if something's wrong; what it returns is said after "ok"</param>
        static void Check(string title, Func<string> body)
        {
            ran++;
            try
            {
                string note = body();
                Console.WriteLine("ok      " + title + (string.IsNullOrEmpty(note) ? "" : "\n        (" + note + ")"));
            }
            catch (Exception error)
            {
                notOk++;
                Console.WriteLine("not ok  " + title + "\n        " + error.Message);
            }
        }

        /// <summary>Throws unless `ok`.</summary>
        /// <param name="ok">what should be so</param>
        /// <param name="what">what's wrong if it isn't</param>
        static void Expect(bool ok, string what)
        {
            if (!ok) throw new Exception(what);
        }

        /// <summary>A new, empty folder of the run's.</summary>
        /// <param name="name">what it's for</param>
        /// <returns>its path</returns>
        static string Fresh(string name)
        {
            string folder = Path.Combine(work, name + "-" + (++made));
            Directory.CreateDirectory(folder);
            return folder;
        }

        /// <summary>
        /// A folder deleted as the uninstaller tries it: a few times, a moment
        /// apart (something of Windows' own may hold a file a moment).
        /// </summary>
        /// <param name="files">what it's deleted through</param>
        /// <param name="folder">the folder</param>
        /// <returns>what became of it, the last time</returns>
        static ByHandle.Outcome Tried(ByHandle files, string folder)
        {
            var outcome = Left;
            for (int attempt = 0; attempt < 4 && outcome == Left; attempt++)
            {
                if (attempt > 0) Thread.Sleep(300);
                outcome = files.DeleteTree(folder);
            }
            return outcome;
        }

        /// <summary>
        /// A stand-in for a profile: files and folders of the kinds one has,
        /// and the awkward ones (read-only, hidden, deep, many).
        /// </summary>
        /// <param name="root">the folder to make</param>
        /// <param name="many">how many files go in one folder of it</param>
        static void MakeTree(string root, int many)
        {
            Directory.CreateDirectory(root);
            File.WriteAllText(Path.Combine(root, "prefs.js"), "user_pref(\"a\", 1);\n");
            File.WriteAllBytes(Path.Combine(root, "places.sqlite"), new byte[70000]);
            string readOnly = Path.Combine(root, "read-only.txt");
            File.WriteAllText(readOnly, "x");
            File.SetAttributes(readOnly, FileAttributes.ReadOnly);
            string hidden = Path.Combine(root, "hidden.dat");
            File.WriteAllText(hidden, "x");
            File.SetAttributes(hidden, FileAttributes.Hidden | FileAttributes.System | FileAttributes.ReadOnly);
            Directory.CreateDirectory(Path.Combine(root, "empty"));
            string nested = Path.Combine(root, "storage", "default", "https+++example.com", "ls");
            Directory.CreateDirectory(nested);
            File.WriteAllText(Path.Combine(nested, "data.sqlite"), "x");
            string named = Path.Combine(root, "üñí ימין 日本");
            Directory.CreateDirectory(named);
            File.WriteAllText(Path.Combine(named, "☃.txt"), "x");
            string closed = Path.Combine(root, "read-only-folder");
            Directory.CreateDirectory(closed);
            File.WriteAllText(Path.Combine(closed, "in.txt"), "x");
            new DirectoryInfo(closed).Attributes |= FileAttributes.ReadOnly;
            // (Past 260 letters: made by the long form of the path.)
            string deep = "\\\\?\\" + root;
            for (int i = 0; i < 12; i++)
            {
                deep += "\\" + new string((char)('a' + i), 40);
                if (!CreateDirectory(deep, IntPtr.Zero)) throw new Win32Exception();
            }
            using (var file = CreateFile(deep + "\\deep.txt", 0x40000000, 0, IntPtr.Zero, 1, 0x80, IntPtr.Zero))
            {
                if (file.IsInvalid) throw new Win32Exception();
            }
            if (many > 0)
            {
                string full = Path.Combine(root, "many");
                Directory.CreateDirectory(full);
                var nothing = new byte[0];
                for (int i = 0; i < many; i++) File.WriteAllBytes(Path.Combine(full, "entry-" + i.ToString("D5") + "-with-a-name-long-enough-to-fill-the-list.bin"), nothing);
            }
        }

        /// <summary>A folder with a few files in folders: quick to make, and to delete.</summary>
        /// <param name="root">the folder to make</param>
        static void MakeSmall(string root)
        {
            foreach (string folder in new[] { "a\\sub", "b", "c\\d" })
            {
                string full = Path.Combine(root, folder);
                Directory.CreateDirectory(full);
                for (int i = 0; i < 12; i++) File.WriteAllText(Path.Combine(full, "file-" + i + ".txt"), "x");
            }
        }

        /// <summary>What's outside the folders deleted, which nothing may touch: made.</summary>
        /// <param name="outside">the folder to make it in</param>
        static void MakeKept(string outside)
        {
            Directory.CreateDirectory(Path.Combine(outside, "kept"));
            File.WriteAllText(Path.Combine(outside, "canary.txt"), "kept");
            File.WriteAllText(Path.Combine(outside, "kept", "canary.txt"), "kept");
        }

        /// <summary>Whether what MakeKept made is all still there, as made.</summary>
        /// <param name="outside">the folder it was made in</param>
        /// <returns>true if it is</returns>
        static bool Kept(string outside)
        {
            try
            {
                return File.ReadAllText(Path.Combine(outside, "canary.txt")) == "kept" && File.ReadAllText(Path.Combine(outside, "kept", "canary.txt")) == "kept";
            }
            catch (Exception)
            {
                return false;
            }
        }

        /// <summary>A whole folder, each way of deleting it.</summary>
        static string Whole()
        {
            foreach (bool plain in new[] { false, true })
            {
                foreach (bool strict in new[] { false, true })
                {
                    string how = (strict ? "strict" : "not strict") + (plain ? ", the older way" : "");
                    string root = Path.Combine(Fresh("whole"), "profile");
                    MakeTree(root, plain || strict ? 150 : 3000);
                    var files = new ByHandle(strict, plain);
                    var outcome = Tried(files, root);
                    Expect(outcome == Gone && !Directory.Exists(root), "not gone (" + how + "): " + outcome + ", " + (Directory.Exists(root) ? "still there" : "gone"));
                    Expect(Directory.Exists(Path.GetDirectoryName(root)), "the folder it was in went too (" + how + ")");
                    Expect(files.DeleteTree(root) == Gone, "one already gone isn't Gone (" + how + ")");
                    Expect(files.DeleteTree(Path.Combine(work, "never", "there", "at all")) == Gone, "one whose folder isn't there isn't Gone (" + how + ")");
                }
            }
            return null;
        }

        /// <summary>Links in a folder, and a folder that's one.</summary>
        static string Links()
        {
            string home = Fresh("links");
            string outside = Path.Combine(home, "outside");
            MakeKept(outside);
            string elsewhere = Path.Combine(outside, "read-only.txt");
            File.WriteAllText(elsewhere, "kept");
            bool symbolic = true;
            int n = 0;
            foreach (bool plain in new[] { false, true })
            {
                foreach (bool strict in new[] { false, true })
                {
                    string how = (strict ? "strict" : "not strict") + (plain ? ", the older way" : "");
                    string root = Path.Combine(home, "profile-" + (++n));
                    MakeTree(root, 0);
                    MakeJunction(Path.Combine(root, "storage", "junction"), outside);
                    MakeJunction(Path.Combine(root, "junction"), Path.Combine(outside, "kept"));
                    symbolic = symbolic && SymbolicLink(Path.Combine(root, "link-to-folder"), outside, true) && SymbolicLink(Path.Combine(root, "storage", "link-to-file"), Path.Combine(outside, "canary.txt"), false);
                    File.SetAttributes(elsewhere, FileAttributes.Normal);
                    if (!CreateHardLink(Path.Combine(root, "other-name.txt"), elsewhere, IntPtr.Zero)) throw new Win32Exception();
                    File.SetAttributes(elsewhere, FileAttributes.ReadOnly | FileAttributes.Hidden);
                    var files = new ByHandle(strict, plain);
                    var outcome = Tried(files, root);
                    Expect(outcome == Gone && !Directory.Exists(root), "not gone (" + how + "): " + outcome);
                    Expect(Kept(outside), "what a link led to was touched (" + how + ")");
                    Expect(File.Exists(elsewhere) && File.ReadAllText(elsewhere) == "kept", "the file elsewhere went with its other name (" + how + ")");
                    Expect((File.GetAttributes(elsewhere) & (FileAttributes.ReadOnly | FileAttributes.Hidden)) == (FileAttributes.ReadOnly | FileAttributes.Hidden), "the file elsewhere isn't read-only and hidden any more (" + how + "): " + File.GetAttributes(elsewhere));

                    string link = Path.Combine(home, "is-a-link-" + n);
                    MakeJunction(link, outside);
                    Expect(files.DeleteTree(link) == Gone && !Directory.Exists(link), "a folder that's a junction not gone (" + how + ")");
                    Expect(Kept(outside), "what the folder led to was touched (" + how + ")");
                }
            }
            File.SetAttributes(elsewhere, FileAttributes.Normal);
            return symbolic ? null : "symbolic links can't be made on this computer as this account: junctions and other names only";
        }

        /// <summary>A file held open by another program.</summary>
        static string Held()
        {
            foreach (bool strict in new[] { false, true })
            {
                string how = strict ? "strict" : "not strict";
                var files = new ByHandle(strict);
                string root = Path.Combine(Fresh("held"), "profile");
                MakeSmall(root);
                string held = Path.Combine(root, "c", "d", "held.bin");
                using (new FileStream(held, FileMode.Create, FileAccess.ReadWrite, FileShare.Read))
                {
                    var outcome = files.DeleteTree(root);
                    Expect(outcome == Left && File.Exists(held), "a held file: " + outcome + (File.Exists(held) ? "" : ", and it's gone") + " (" + how + ")");
                    Expect(!Directory.Exists(Path.Combine(root, "a")), "what wasn't held was left too (" + how + ")");
                }
                Expect(Tried(files, root) == Gone && !Directory.Exists(root), "not gone once it wasn't held (" + how + ")");

                MakeSmall(root);
                using (new FileStream(held, FileMode.Create, FileAccess.ReadWrite, FileShare.ReadWrite | FileShare.Delete))
                {
                    Expect(Tried(files, root) == Gone && !Directory.Exists(root), "a file its holder lets be deleted kept the folder (" + how + ")");
                }
            }
            return null;
        }

        /// <summary>Folders within folders, past how deep it goes.</summary>
        static string Deep()
        {
            foreach (bool strict in new[] { false, true })
            {
                string root = Path.Combine(Fresh("deep"), "profile");
                string far = Path.Combine(root, "a", "b", "c", "d", "e");
                Directory.CreateDirectory(far);
                File.WriteAllText(Path.Combine(far, "far.txt"), "x");
                File.WriteAllText(Path.Combine(root, "near.txt"), "x");
                File.WriteAllText(Path.Combine(root, "a", "b", "near.txt"), "x");
                var files = new ByHandle(strict) { Deepest = 3 };
                Expect(files.DeleteTree(root) == Left, "a folder deeper than it goes isn't Left");
                Expect(File.Exists(Path.Combine(far, "far.txt")), "what's deeper than it goes went");
                Expect(!File.Exists(Path.Combine(root, "near.txt")) && !File.Exists(Path.Combine(root, "a", "b", "near.txt")), "what isn't deeper than it goes was left");
                Expect(new ByHandle(strict).DeleteTree(root) == Gone && !Directory.Exists(root), "not gone, as deep as it ordinarily goes");
            }
            return null;
        }

        /// <summary>Files and empty folders, and each where the other's meant.</summary>
        static string Kinds()
        {
            foreach (bool plain in new[] { false, true })
            {
                foreach (bool strict in new[] { false, true })
                {
                    string how = (strict ? "strict" : "not strict") + (plain ? ", the older way" : "");
                    var files = new ByHandle(strict, plain);
                    string home = Fresh("kinds");
                    string file = Path.Combine(home, "file.bin"), folder = Path.Combine(home, "folder"), hollow = Path.Combine(home, "hollow"), locked = Path.Combine(home, "read-only.bin");
                    File.WriteAllText(file, "x");
                    File.WriteAllText(locked, "x");
                    File.SetAttributes(locked, FileAttributes.ReadOnly);
                    Directory.CreateDirectory(folder);
                    File.WriteAllText(Path.Combine(folder, "in.txt"), "x");
                    Directory.CreateDirectory(hollow);
                    Expect(files.DeleteFile(folder) == Gone && File.Exists(Path.Combine(folder, "in.txt")), "a folder deleted as a file (" + how + ")");
                    Expect(files.DeleteTree(file) == Gone && File.Exists(file), "a file deleted as a folder (" + how + ")");
                    Expect(files.DeleteEmpty(file) == Gone && File.Exists(file), "a file deleted as an empty folder (" + how + ")");
                    Expect(files.DeleteTree(Path.Combine(file, "under", "it")) == Gone && files.DeleteFile(Path.Combine(file, "under")) == Gone && File.Exists(file), "what would be past a file is not Gone (" + how + ")");
                    Expect(files.DeleteEmpty(folder) == Left && File.Exists(Path.Combine(folder, "in.txt")), "a folder with something in it deleted as an empty one (" + how + ")");
                    Expect(files.DeleteEmpty(hollow) == Gone && !Directory.Exists(hollow), "an empty folder not deleted (" + how + ")");
                    Expect(files.DeleteFile(file) == Gone && !File.Exists(file), "a file not deleted (" + how + ")");
                    Expect(files.DeleteFile(locked) == Gone && !File.Exists(locked), "a read-only file not deleted (" + how + ")");
                    Expect(files.DeleteFile(file) == Gone && files.DeleteEmpty(hollow) == Gone && files.DeleteFile(Path.Combine(home, "no", "such", "file")) == Gone, "what isn't there isn't Gone (" + how + ")");
                    Expect(Directory.GetFileSystemEntries(home).Length == 1, "more or less left than the one folder (" + how + "): " + string.Join(", ", Directory.GetFileSystemEntries(home)));
                }
            }
            return null;
        }

        /// <summary>A link on the way, with the strictness and without.</summary>
        static string Strict()
        {
            string home = Fresh("strict");
            string real = Path.Combine(home, "real", "Firefox");
            const string list = "[General]\r\nVersion=2\r\n";
            MakeTree(Path.Combine(real, "Profiles", "one"), 0);
            MakeSmall(Path.Combine(real, "Profiles", "two"));
            File.WriteAllText(Path.Combine(real, "profiles.ini"), list);
            File.WriteAllText(Path.Combine(real, "file.bin"), "x");
            Directory.CreateDirectory(Path.Combine(real, "hollow"));
            // (The link two folders above what's asked for, and the folder it's in itself.)
            string via = Path.Combine(home, "via");
            MakeJunction(via, Path.Combine(home, "real"));
            string through = Path.Combine(via, "Firefox");
            string direct = Path.Combine(home, "direct");
            MakeJunction(direct, real);
            var strict = new ByHandle(true);
            foreach (string way in new[] { through, direct })
            {
                Expect(strict.DeleteTree(Path.Combine(way, "Profiles", "one")) == Link, "a folder past a link: not Link");
                Expect(strict.DeleteFile(Path.Combine(way, "file.bin")) == Link, "a file past a link: not Link");
                Expect(strict.DeleteEmpty(Path.Combine(way, "hollow")) == Link, "an empty folder past a link: not Link");
                Expect(!strict.WriteText(Path.Combine(way, "profiles.ini"), "changed"), "a list past a link written");
                Expect(!strict.WriteText(Path.Combine(way, "new.ini"), "new"), "a new file written past a link");
                bool refused = false;
                try { strict.ReadText(Path.Combine(way, "profiles.ini")); } catch (IOException) { refused = true; }
                Expect(refused, "a list past a link read");
            }
            Expect(File.Exists(Path.Combine(real, "Profiles", "one", "storage", "default", "https+++example.com", "ls", "data.sqlite")) && File.Exists(Path.Combine(real, "Profiles", "one", "read-only.txt")), "something of the folder past the link went");
            Expect(File.ReadAllText(Path.Combine(real, "profiles.ini")) == list && File.Exists(Path.Combine(real, "file.bin")) && Directory.Exists(Path.Combine(real, "hollow")), "something past the link was changed");
            Expect(Directory.GetFileSystemEntries(real).Length == 4, "something was put past the link: " + string.Join(", ", Directory.GetFileSystemEntries(real)));

            // (No link: the same things done, the path's letters in another case.)
            Expect(strict.ReadText(Path.Combine(real, "PROFILES.INI").ToUpperInvariant()) == list, "a list with no link on the way not read");
            Expect(strict.WriteText(Path.Combine(real, "profiles.ini"), "changed") && File.ReadAllText(Path.Combine(real, "profiles.ini")) == "changed", "a list with no link on the way not written");
            Expect(strict.DeleteTree(Path.Combine(real, "Profiles", "one").ToUpperInvariant()) == Gone && !Directory.Exists(Path.Combine(real, "Profiles", "one")), "a folder with no link on the way not gone");
            Expect(Directory.Exists(Path.Combine(real, "Profiles", "two", "a", "sub")), "the folder beside it went");

            // (Without the strictness: gone through, as the user's own programs could.)
            var lax = new ByHandle(false);
            Expect(lax.ReadText(Path.Combine(through, "profiles.ini")) == "changed", "not read through a link, without the strictness");
            Expect(lax.WriteText(Path.Combine(through, "profiles.ini"), "again") && File.ReadAllText(Path.Combine(real, "profiles.ini")) == "again", "not written through a link, without the strictness");
            Expect(lax.DeleteFile(Path.Combine(through, "file.bin")) == Gone && !File.Exists(Path.Combine(real, "file.bin")), "a file not deleted through a link, without the strictness");
            Expect(lax.DeleteTree(Path.Combine(through, "Profiles", "two")) == Gone && !Directory.Exists(Path.Combine(real, "Profiles", "two")), "a folder not deleted through a link, without the strictness");
            return null;
        }

        /// <summary>
        /// A folder that's open, as the deleting opens one, made a link to
        /// another: what's then listed and opened from the open folder.
        /// </summary>
        static string Turned()
        {
            string home = Fresh("turned");
            string target = Path.Combine(home, "target");
            Directory.CreateDirectory(Path.Combine(target, "y"));
            File.WriteAllText(Path.Combine(target, "x"), "kept");
            string folder = Path.Combine(home, "folder");
            foreach (bool strict in new[] { false, true })
            {
                Directory.CreateDirectory(folder);
                var files = new ByHandle(strict);
                ByHandle.Outcome why;
                using (var above = files.Folder(home, out why))
                {
                    Expect(above != null, "the folder it's in not opened: " + why);
                    int status;
                    using (var open = ByHandle.ToDelete(above, "folder", true, out status))
                    {
                        Expect(open != null, "the folder not opened: " + status.ToString("X8"));
                        MakeJunction(folder, target);
                        Expect(File.Exists(Path.Combine(folder, "x")), "the folder wasn't made a link while open (the check's own doing)");
                        List<KeyValuePair<string, bool>> found;
                        Expect(ByHandle.Listed(open, out found), "the open folder not listed");
                        Expect(found.Count == 0, "listed through the link: " + string.Join(", ", found.Select(f => f.Key)));
                        foreach (bool follow in new[] { false, true })
                        {
                            foreach (string name in new[] { "x", "y" })
                            {
                                using (var past = ByHandle.In(open, name, 0x80, 0, 1, follow, out status)) Expect(past == null, "\"" + name + "\" opened through the link" + (follow ? " (links followed)" : ""));
                            }
                        }
                    }
                    // (And deleted, as it is now: the link goes, not what it leads to.)
                    Expect(files.DeleteTree(folder) == Gone && !Directory.Exists(folder), "the folder, now a link, not gone");
                }
                Expect(File.ReadAllText(Path.Combine(target, "x")) == "kept" && Directory.Exists(Path.Combine(target, "y")), "what the link led to was touched");
            }
            return null;
        }

        /// <summary>
        /// A folder deleted while another thread keeps putting a link to
        /// somewhere else in the place of a folder in it, or of one on the
        /// way to it: over and over, for a few seconds each.
        /// </summary>
        static string Swapped()
        {
            string home = Fresh("swapped");
            string outside = Path.Combine(home, "outside");
            MakeKept(outside);
            MakeSmall(Path.Combine(outside, "profile"));
            var notes = new List<string>();

            // In the folder: a\sub is a folder, then a link to outside, then a folder.
            foreach (bool strict in new[] { false, true })
            {
                var files = new ByHandle(strict);
                string root = Path.Combine(home, strict ? "profile-strict" : "profile");
                string sub = Path.Combine(root, "a", "sub");
                int rounds = 0, swaps = 0, parked = 0;
                for (var end = DateTime.UtcNow.AddSeconds(2.5); DateTime.UtcNow < end; rounds++)
                {
                    MakeSmall(root);
                    var stop = new ManualResetEventSlim(false);
                    var racer = new Thread(() =>
                    {
                        while (!stop.IsSet)
                        {
                            try { Directory.Move(sub, Path.Combine(home, "parked-" + (++parked))); } catch (Exception) { }
                            try { MakeJunction(sub, outside); swaps++; } catch (Exception) { }
                            try { Directory.Delete(sub); } catch (Exception) { }
                            try { Directory.CreateDirectory(sub); File.WriteAllText(Path.Combine(sub, "again.txt"), "x"); } catch (Exception) { }
                        }
                    });
                    racer.Start();
                    // (Deleted once the swapping is under way.)
                    int already = swaps;
                    SpinWait.SpinUntil(() => Volatile.Read(ref swaps) > already, 500);
                    var outcome = files.DeleteTree(root);
                    stop.Set();
                    racer.Join();
                    Expect(Kept(outside) && File.Exists(Path.Combine(outside, "profile", "a", "sub", "file-0.txt")), "something outside the folder went (a link in it; round " + rounds + ", " + outcome + (strict ? ", strict" : "") + ")");
                    if (IsLink(sub)) Directory.Delete(sub);
                    Expect(Tried(files, root) == Gone, "the folder not gone once nothing was swapping (round " + rounds + ")");
                }
                notes.Add(rounds + " deletes against " + swaps + " links put in the folder" + (strict ? " (strict)" : ""));
            }

            // On the way to it, with the strictness: base\mid is the folder it's in, then a link to a place with a folder of the same name.
            {
                var files = new ByHandle(true);
                string mid = Path.Combine(home, "base", "mid"), aside = Path.Combine(home, "base", "mid-aside");
                string root = Path.Combine(mid, "profile");
                int rounds = 0, swaps = 0, refused = 0;
                for (var end = DateTime.UtcNow.AddSeconds(2.5); DateTime.UtcNow < end; rounds++)
                {
                    MakeSmall(root);
                    var stop = new ManualResetEventSlim(false);
                    var racer = new Thread(() =>
                    {
                        while (!stop.IsSet)
                        {
                            try { Directory.Move(mid, aside); MakeJunction(mid, outside); swaps++; } catch (Exception) { }
                            try { if (IsLink(mid)) { Directory.Delete(mid); Directory.Move(aside, mid); } } catch (Exception) { }
                        }
                    });
                    racer.Start();
                    // (Deleted once the swapping is under way.)
                    int already = swaps;
                    SpinWait.SpinUntil(() => Volatile.Read(ref swaps) > already, 500);
                    var outcome = files.DeleteTree(root);
                    stop.Set();
                    racer.Join();
                    if (outcome == Link) refused++;
                    Expect(Kept(outside) && File.Exists(Path.Combine(outside, "profile", "a", "sub", "file-0.txt")) && Directory.GetFiles(Path.Combine(outside, "profile"), "*", SearchOption.AllDirectories).Length == 36, "something outside the folder went (a link on the way; round " + rounds + ", " + outcome + ")");
                    if (Directory.Exists(aside))
                    {
                        if (Directory.Exists(mid)) Directory.Delete(mid);
                        Directory.Move(aside, mid);
                    }
                    Expect(Tried(files, root) == Gone, "the folder not gone once nothing was swapping (on the way; round " + rounds + ")");
                }
                notes.Add(rounds + " strict deletes against " + swaps + " links put on the way (" + refused + " refused as past a link)");
            }
            return string.Join("; ", notes);
        }

        /// <summary>A list written and read.</summary>
        static string Lists()
        {
            foreach (bool strict in new[] { false, true })
            {
                string how = strict ? "strict" : "not strict";
                var files = new ByHandle(strict);
                string home = Fresh("lists");
                string path = Path.Combine(home, "profiles.ini");
                const string first = "[General]\r\nVersion=2\r\n";
                const string second = "[Profile0]\nName=üñí 日本\nPath=Profiles/abc.default\n";
                Expect(files.ReadText(path) == null, "a list that isn't there read (" + how + ")");
                Expect(files.WriteText(path, first), "a new list not written (" + how + ")");
                Expect(File.ReadAllBytes(path).SequenceEqual(new UTF8Encoding(false).GetBytes(first)), "not written as it's given, UTF-8 with no byte order mark (" + how + ")");
                Expect(files.WriteText(path, second) && File.ReadAllBytes(path).SequenceEqual(new UTF8Encoding(false).GetBytes(second)), "not written in the old one's place (" + how + ")");
                Expect(files.ReadText(path) == second, "not read back as written (" + how + ")");
                File.WriteAllText(path, second, new UTF8Encoding(true));
                Expect(files.ReadText(path) == second, "one with a byte order mark not read as File.ReadAllText reads it (" + how + ")");
                File.WriteAllText(path, second, Encoding.Unicode);
                Expect(files.ReadText(path) == File.ReadAllText(path) && files.ReadText(path) == second, "one in UTF-16 not read as File.ReadAllText reads it (" + how + ")");
                Expect(files.WriteText(path, second), "not written over one in UTF-16 (" + how + ")");
                File.SetAttributes(path, FileAttributes.ReadOnly);
                Expect(!files.WriteText(path, "new") && File.ReadAllText(path) == second, "a read-only list written over (" + how + ")");
                File.SetAttributes(path, FileAttributes.Normal);
                using (new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read))
                {
                    Expect(!files.WriteText(path, "new"), "a list another program holds written over (" + how + ")");
                }
                Expect(File.ReadAllText(path) == second, "the held list isn't as it was (" + how + ")");
                Expect(Directory.GetFileSystemEntries(home).Length == 1, "something left beside the list (" + how + "): " + string.Join(", ", Directory.GetFileSystemEntries(home)));
                Expect(files.WriteText(path, "") && File.ReadAllBytes(path).Length == 0, "an empty list not written (" + how + ")");
                bool refused = false;
                try { refused = files.ReadText(home) == null; } catch (IOException) { refused = true; }
                Expect(refused, "a folder read as a list (" + how + ")");
            }
            return null;
        }

        /// <summary>
        /// Stand-ins for Firefox's two folders, with this install's data
        /// and another's.
        /// </summary>
        /// <param name="home">the folder they're made in</param>
        /// <param name="root">Firefox's folder in the roaming data's stand-in</param>
        /// <param name="localRoot">and in the local data's</param>
        static void MakeFirefox(string home, out string root, out string localRoot)
        {
            root = Path.Combine(home, "Roaming", "Mozilla", "Firefox");
            localRoot = Path.Combine(home, "Local", "Mozilla", "Firefox");
            string one = "one-" + tag + ".default-release", another = "two-" + tag + ".another", grouped = "three-" + tag + ".grouped";
            string task = "four-" + tag + ".MozillaBackgroundTask-" + Hash + "-backgroundupdate", othersTask = "five-" + tag + ".MozillaBackgroundTask-" + Other + "-backgroundupdate";
            MakeTree(Path.Combine(root, "Profiles", one), 0);
            MakeSmall(Path.Combine(localRoot, "Profiles", one, "cache2"));
            foreach (string where in new[] { root, localRoot })
            {
                MakeSmall(Path.Combine(where, "Profiles", another));
                MakeSmall(Path.Combine(where, "Profiles", grouped));
                MakeSmall(Path.Combine(where, "Profiles", task));
                MakeSmall(Path.Combine(where, "Profiles", othersTask));
            }
            File.WriteAllText(Path.Combine(root, "profiles.ini"), string.Join("\r\n", new[]
            {
                "[Install" + Hash + "]", "Default=Profiles/" + one, "Locked=1", "",
                "[Profile1]", "Name=another", "IsRelative=1", "Path=Profiles/" + another, "",
                "[Profile0]", "Name=default-release", "IsRelative=1", "Path=Profiles/" + one, "StoreID=1a2b3c4d", "",
                "[General]", "StartWithLastProfile=1", "Version=2", "",
                "[BackgroundTasksProfiles]", "MozillaBackgroundTask-" + Hash + "-backgroundupdate=" + task, "MozillaBackgroundTask-" + Other + "-backgroundupdate=" + othersTask, "",
            }));
            File.WriteAllText(Path.Combine(root, "installs.ini"), string.Join("\r\n", new[]
            {
                "[" + Hash + "]", "Default=Profiles/" + one, "Locked=1", "",
                "[" + Other + "]", "Default=Profiles/" + another, "Locked=1", "",
            }));
            string groups = Path.Combine(root, "Profile Groups");
            Directory.CreateDirectory(Path.Combine(groups, "avatars"));
            Directory.CreateDirectory(Path.Combine(groups, "Taskbar"));
            File.WriteAllText(Path.Combine(groups, "1a2b3c4d.sqlite"), "x");
            File.WriteAllText(Path.Combine(groups, "1a2b3c4d.sqlite-wal"), "x");
            File.WriteAllText(Path.Combine(groups, "9f9f9f9f.sqlite"), "another group's");
            File.WriteAllText(Path.Combine(groups, "avatars", "0f8fad5b-d9cb-469f-a165-70867728950e"), "x");
            File.WriteAllText(Path.Combine(groups, "1a2b3c4d.mosaic.json"), "{\"profiles\":[{\"path\":\"Profiles/" + one + "\",\"local\":\"Profiles/" + one + "\"},{\"path\":\"Profiles/" + grouped + "\",\"local\":\"Profiles/" + grouped + "\",\"avatar\":\"0f8fad5b-d9cb-469f-a165-70867728950e\"}]}");
            File.WriteAllText(Path.Combine(groups, "Taskbar", "mine.aumid"), Hash + ".Profile2");
            File.WriteAllText(Path.Combine(groups, "Taskbar", "theirs.aumid"), Other + ".Profile1");
        }

        /// <summary>UserData's Delete, on the stand-ins.</summary>
        static string Everything()
        {
            string one = "one-" + tag + ".default-release", another = "two-" + tag + ".another", grouped = "three-" + tag + ".grouped";
            string task = "four-" + tag + ".MozillaBackgroundTask-" + Hash + "-backgroundupdate", othersTask = "five-" + tag + ".MozillaBackgroundTask-" + Other + "-backgroundupdate";
            string reports = Path.Combine(Path.GetTempPath(), "mosaic-minidumps-" + one);
            foreach (bool strict in new[] { false, true })
            {
                string how = strict ? "strict" : "not strict";
                string root, localRoot;
                MakeFirefox(Fresh("everything"), out root, out localRoot);
                Directory.CreateDirectory(reports);
                File.WriteAllText(Path.Combine(reports, "report.dmp"), "x");
                var plan = UserData.FindIn(root, localRoot, Hash);
                plan.HelloKeys.Clear();
                Expect(plan.Kept == null && plan.Profile == Path.Combine(root, "Profiles", one) && plan.LocalProfile == Path.Combine(localRoot, "Profiles", one), "its profile not found: " + plan.Profile + ", " + plan.LocalProfile + ", " + plan.Kept);
                foreach (string where in new[] { root, localRoot })
                {
                    foreach (string its in new[] { grouped, task }) Expect(plan.Others.Contains(Path.Combine(where, "Profiles", its)), "not found as its own: " + Path.Combine(where, "Profiles", its));
                    foreach (string theirs in new[] { another, othersTask }) Expect(!plan.Others.Contains(Path.Combine(where, "Profiles", theirs)), "another install's taken as its own: " + Path.Combine(where, "Profiles", theirs));
                }
                Expect(plan.Files.Count >= 4, "its group's files not found: " + string.Join(", ", plan.Files));
                string profiles, installs;
                UserData.Edited(plan, out profiles, out installs);
                Expect(profiles != null && installs != null && !profiles.Contains(Hash) && !profiles.Contains(one) && profiles.Contains("[Profile0]\r\nName=another") && !installs.Contains("[" + Hash + "]") && installs.Contains("[" + Other + "]"), "the lists wouldn't be edited right:\n" + profiles + installs);

                var left = UserData.Delete(plan, strict);
                Expect(left.Count == 0, "left (" + how + "): " + string.Join(", ", left));
                foreach (string where in new[] { root, localRoot })
                {
                    foreach (string gone in new[] { one, grouped, task }) Expect(!Directory.Exists(Path.Combine(where, "Profiles", gone)), "still there (" + how + "): " + Path.Combine(where, "Profiles", gone));
                    foreach (string kept in new[] { another, othersTask }) Expect(Directory.GetFiles(Path.Combine(where, "Profiles", kept), "*", SearchOption.AllDirectories).Length == 36, "another install's was touched (" + how + "): " + Path.Combine(where, "Profiles", kept));
                }
                Expect(!Directory.Exists(reports), "its crash reports are still there (" + how + ")");
                string groups = Path.Combine(root, "Profile Groups");
                Expect(string.Join(", ", Directory.GetFiles(groups, "*", SearchOption.AllDirectories).Select(f => f.Substring(groups.Length + 1)).OrderBy(f => f, StringComparer.Ordinal)) == "9f9f9f9f.sqlite, Taskbar\\theirs.aumid", "the group's files (" + how + "): " + string.Join(", ", Directory.GetFiles(groups, "*", SearchOption.AllDirectories)));
                Expect(File.ReadAllText(Path.Combine(root, "profiles.ini")) == profiles && File.ReadAllText(Path.Combine(root, "installs.ini")) == installs, "the lists aren't as they were to be (" + how + ")");
                Expect(string.Join(", ", Directory.GetFileSystemEntries(root).Select(Path.GetFileName).OrderBy(f => f, StringComparer.Ordinal)) == "Profile Groups, Profiles, installs.ini, profiles.ini", "something left beside the lists (" + how + "): " + string.Join(", ", Directory.GetFileSystemEntries(root)));
            }

            // A link on the way to all of it.
            {
                string home = Fresh("everything-linked");
                string root, localRoot;
                MakeFirefox(Path.Combine(home, "real"), out root, out localRoot);
                MakeJunction(Path.Combine(home, "via"), Path.Combine(home, "real"));
                string viaRoot = Path.Combine(home, "via", "Roaming", "Mozilla", "Firefox"), viaLocal = Path.Combine(home, "via", "Local", "Mozilla", "Firefox");
                string before = Snapshot(Path.Combine(home, "real"));
                var plan = UserData.FindIn(viaRoot, viaLocal, Hash);
                plan.HelloKeys.Clear();
                Expect(plan.Kept == null && plan.Profile == Path.Combine(viaRoot, "Profiles", one), "its profile not found through the link: " + plan.Profile);
                var left = UserData.Delete(plan, true);
                Expect(Snapshot(Path.Combine(home, "real")) == before, "something past the link was touched, with the strictness");
                foreach (string said in new[] { plan.Profile, plan.LocalProfile, Path.Combine(viaRoot, "Profiles", grouped), Path.Combine(viaRoot, "Profiles", task), Path.Combine(viaRoot, "Profile Groups", "1a2b3c4d.sqlite"), Path.Combine(viaRoot, "profiles.ini") + " (its entry)" })
                {
                    Expect(left.Contains(said), "not said to be left: " + said + "\n        said: " + string.Join(", ", left));
                }
                // (Without the strictness it's gone through, as the user's own programs could.)
                left = UserData.Delete(plan, false);
                Expect(left.Count == 0 && !Directory.Exists(Path.Combine(root, "Profiles", one)) && Directory.Exists(Path.Combine(root, "Profiles", another)), "not deleted through the link, without the strictness: " + string.Join(", ", left));
            }
            return null;
        }

        /// <summary>
        /// What's in a folder, and each file's size and attributes: to tell
        /// if any of it changed. (Not gone into: MakeTree's folders past 260
        /// letters, which .NET's own listing stops at.)
        /// </summary>
        /// <param name="folder">the folder</param>
        /// <returns>a line for each thing in it</returns>
        static string Snapshot(string folder)
        {
            var lines = new List<string>();
            foreach (string entry in Directory.GetFileSystemEntries(folder).OrderBy(e => e, StringComparer.Ordinal))
            {
                if (!Directory.Exists(entry)) lines.Add(entry + " " + new FileInfo(entry).Length + " " + File.GetAttributes(entry));
                else if (IsLink(entry) || Path.GetFileName(entry).Length == 40) lines.Add(entry + "\\ " + File.GetAttributes(entry));
                else lines.Add(entry + "\\\n" + Snapshot(entry));
            }
            return string.Join("\n", lines);
        }

        /// <summary>Whether a path is a link itself (a junction, a symbolic link).</summary>
        /// <param name="path">the path</param>
        /// <returns>true if it is</returns>
        static bool IsLink(string path)
        {
            try
            {
                return (File.GetAttributes(path) & FileAttributes.ReparsePoint) != 0;
            }
            catch (Exception)
            {
                return false;
            }
        }

        /// <summary>
        /// A junction made: the folder at `link` (made if it isn't there;
        /// empty) leads to `target` from then on.
        /// </summary>
        /// <param name="link">the folder that becomes the link</param>
        /// <param name="target">the folder it leads to</param>
        static void MakeJunction(string link, string target)
        {
            Directory.CreateDirectory(link);
            using (var handle = CreateFile(link, 0x40000000, 7, IntPtr.Zero, 3, 0x02000000 | 0x00200000, IntPtr.Zero))
            {
                if (handle.IsInvalid) throw new Win32Exception();
                // (A mount point's data: its tag, the data's length, then where its two names are in what follows, and the names.)
                byte[] name = Encoding.Unicode.GetBytes("\\??\\" + Path.GetFullPath(target));
                var data = new byte[20 + name.Length];
                BitConverter.GetBytes(0xA0000003u).CopyTo(data, 0);
                BitConverter.GetBytes((ushort)(12 + name.Length)).CopyTo(data, 4);
                BitConverter.GetBytes((ushort)name.Length).CopyTo(data, 10);
                BitConverter.GetBytes((ushort)(name.Length + 2)).CopyTo(data, 12);
                name.CopyTo(data, 16);
                int returned;
                if (!DeviceIoControl(handle, 0x000900A4, data, data.Length, IntPtr.Zero, 0, out returned, IntPtr.Zero)) throw new Win32Exception();
            }
        }

        /// <summary>A symbolic link made, if this account may make one.</summary>
        /// <param name="link">the link</param>
        /// <param name="target">what it leads to</param>
        /// <param name="folder">whether that's a folder</param>
        /// <returns>true if it's made</returns>
        static bool SymbolicLink(string link, string target, bool folder)
        {
            return CreateSymbolicLink(link, target, (folder ? 1 : 0) | 2);
        }

        /// <summary>Opens a file or folder by its path.</summary>
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        static extern SafeFileHandle CreateFile(string path, uint access, uint share, IntPtr security, uint disposition, uint flags, IntPtr template);

        /// <summary>Makes a folder (by a path of any length, in its long form).</summary>
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        static extern bool CreateDirectory(string path, IntPtr security);

        /// <summary>Gives a file another name beside the one it has.</summary>
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        static extern bool CreateHardLink(string name, string existing, IntPtr security);

        /// <summary>Makes a symbolic link.</summary>
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.I1)]
        static extern bool CreateSymbolicLink(string link, string target, int flags);

        /// <summary>Asks a drive to do something to an open file or folder (here: make it a junction).</summary>
        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool DeviceIoControl(SafeFileHandle handle, uint code, byte[] data, int length, IntPtr answer, int answerLength, out int returned, IntPtr overlapped);
    }
}
