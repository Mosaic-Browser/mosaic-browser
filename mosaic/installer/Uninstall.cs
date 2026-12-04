/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Mosaic Browser's uninstaller: our window in front of Firefox's uninstaller
// (helper.exe), which removes the program, its shortcuts and what Windows
// knows of it, silently; and, if asked, everything Mosaic Browser keeps on this
// computer deleted too (UserData). Windows' list of installed apps runs it
// (the installed copy's uninstall\mosaic-uninstall.exe: the installer's
// UninstallString, patches/browser-installer-windows-nsis-shared.nsh.patch).
// It's Setup.cs's program, without the installer inside it.
//
// For a copy installed for everyone (in Program Files: its entry in
// Windows' list is the computer's, not the account's), Windows starts it
// with an administrator's rights, asking for permission first, whatever
// the program asks for itself. So with those rights nothing's run from, or
// unpacked into, a folder a program of the user's could write to (TempRoot,
// HelperTemp), nothing of the user's data is deleted or rewritten through a
// link, or by a path that could be pointed elsewhere meanwhile (ByHandle),
// and, where the administrator is another account than the one signed in,
// no data's deleted at all (OtherAccount).
//
// The installed copy runs a copy of itself from the temporary folder, so
// the install's folder can be removed whole; that copy deletes itself once
// it's closed.

using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Threading;
using Microsoft.Win32;
using Microsoft.Win32.SafeHandles;

namespace Mosaic.Setup
{
    /// <summary>
    /// The uninstaller's start, and what keeps it safe when it's run with an
    /// administrator's rights: where its copy goes, and whose account it's
    /// running as.
    /// </summary>
    static class Uninstaller
    {
        const string TempPrefix = "Mosaic-Uninstall-";

        /// <summary>
        /// The uninstaller run. From the installed copy, a copy of itself is
        /// started from the temporary folder in its place; from anywhere else,
        /// its window's shown. With --dry-run, only the report's written.
        /// </summary>
        /// <param name="args">the command line's arguments</param>
        /// <returns>the exit code (1: the copy made isn't what this program is)</returns>
        public static int Run(string[] args)
        {
            string self = Process.GetCurrentProcess().MainModule.FileName;
            string folder = Arg(args, "--folder");
            if (folder == null)
            {
                // (The installed copy: <folder>\uninstall\mosaic-uninstall.exe.)
                string dir = System.IO.Path.GetDirectoryName(self);
                folder = string.Equals(System.IO.Path.GetFileName(dir), "uninstall", StringComparison.OrdinalIgnoreCase)
                    ? System.IO.Path.GetDirectoryName(dir)
                    : Installation.Find();
            }
            if (folder != null) folder = System.IO.Path.GetFullPath(folder).TrimEnd('\\');

            string report = Arg(args, "--dry-run");
            if (report != null) return DryRun(folder, report);

            if (folder != null && Inside(self, folder))
            {
                // A copy run from the temporary folder in this one's place.
                string temp = System.IO.Path.Combine(TempRoot(), TempPrefix + Guid.NewGuid().ToString("N").Substring(0, 8));
                MakeTemp(temp);
                string copy = System.IO.Path.Combine(temp, "mosaic-uninstall.exe");
                File.Copy(self, copy);
                // (The copy held open, and so unchangeable by anything else,
                // from being checked against this program until it's started.)
                using (var held = new FileStream(copy, FileMode.Open, FileAccess.Read, FileShare.Read))
                using (var original = new FileStream(self, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
                {
                    if (Payload.Sha256Of(held) != Payload.Sha256Of(original)) return 1;
                    var start = new ProcessStartInfo(copy, "--uninstall --folder \"" + folder + "\"");
                    start.UseShellExecute = false;
                    start.WorkingDirectory = temp;
                    Process.Start(start).Dispose();
                }
                return 0;
            }

            var app = new Application();
            app.ShutdownMode = ShutdownMode.OnMainWindowClose;
            int code = app.Run(new UninstallWindow(folder));
            CleanUpLater(self);
            return code;
        }

        /// <summary>What follows `name` on the command line.</summary>
        /// <param name="args">the command line's arguments</param>
        /// <param name="name">the argument it follows ("--folder", say)</param>
        /// <returns>the argument after it; null if `name` isn't there, or is the last</returns>
        static string Arg(string[] args, string name)
        {
            int at = Array.IndexOf(args, name);
            return at >= 0 && at + 1 < args.Length ? args[at + 1] : null;
        }

        /// <summary>Whether `file` is in `folder`, or in a folder within it.</summary>
        /// <param name="file">the file's path</param>
        /// <param name="folder">the folder's full path, with no backslash at its end</param>
        /// <returns>true if the file's full path starts with the folder's</returns>
        static bool Inside(string file, string folder)
        {
            return System.IO.Path.GetFullPath(file).StartsWith(folder + "\\", StringComparison.OrdinalIgnoreCase);
        }

        /// <summary>
        /// Whether this is running with an administrator's rights (Windows'
        /// list of installed apps starts an uninstaller so, for a program
        /// installed for everyone).
        /// </summary>
        /// <returns>true if it is; false if not, or if it can't be told</returns>
        internal static bool Elevated()
        {
            try
            {
                using (var identity = WindowsIdentity.GetCurrent())
                {
                    return new WindowsPrincipal(identity).IsInRole(WindowsBuiltInRole.Administrator);
                }
            }
            catch (Exception)
            {
                return false;
            }
        }

        /// <summary>
        /// Where the copy that's run goes: the user's temporary folder; with
        /// an administrator's rights, Windows' own, where nothing of the
        /// user's can rename the copy's folder or put a file of its own in
        /// it for the copy to load (MakeTemp).
        /// </summary>
        /// <returns>the temporary folder's path</returns>
        static string TempRoot()
        {
            if (!Elevated()) return System.IO.Path.GetTempPath();
            return System.IO.Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows), "Temp");
        }

        /// <summary>
        /// The copy's folder made; with an administrator's rights, one only
        /// administrators and Windows itself can open, whatever its parent
        /// would hand on.
        /// </summary>
        /// <param name="folder">the folder to make</param>
        static void MakeTemp(string folder)
        {
            if (!Elevated())
            {
                Directory.CreateDirectory(folder);
                return;
            }
            var security = new System.Security.AccessControl.DirectorySecurity();
            security.SetAccessRuleProtection(true, false);
            var all = System.Security.AccessControl.InheritanceFlags.ContainerInherit | System.Security.AccessControl.InheritanceFlags.ObjectInherit;
            foreach (var who in new[] { WellKnownSidType.BuiltinAdministratorsSid, WellKnownSidType.LocalSystemSid })
            {
                security.AddAccessRule(new System.Security.AccessControl.FileSystemAccessRule(
                    new SecurityIdentifier(who, null), System.Security.AccessControl.FileSystemRights.FullControl, all,
                    System.Security.AccessControl.PropagationFlags.None, System.Security.AccessControl.AccessControlType.Allow));
            }
            Directory.CreateDirectory(folder, security);
        }

        /// <summary>
        /// Where Firefox's uninstaller is to keep its own temporary files
        /// (the copy of itself it runs, what it unpacks to load), with an
        /// administrator's rights: this copy's own folder, which only
        /// administrators can open (MakeTemp), or one made so. Null without
        /// those rights: the user's temporary folder, as it would use itself.
        /// (With them, a folder that can't be made is an error, and Firefox's
        /// uninstaller isn't run: never from the user's folder with those rights.)
        /// </summary>
        /// <returns>the folder; null without those rights</returns>
        internal static string HelperTemp()
        {
            if (!Elevated()) return null;
            string own = System.IO.Path.GetDirectoryName(Process.GetCurrentProcess().MainModule.FileName);
            if (System.IO.Path.GetFileName(own).StartsWith(TempPrefix, StringComparison.Ordinal) && Inside(own + "\\", TempRoot().TrimEnd('\\'))) return own;
            string made = System.IO.Path.Combine(TempRoot(), TempPrefix + Guid.NewGuid().ToString("N").Substring(0, 8));
            MakeTemp(made);
            return made;
        }

        /// <summary>
        /// The account signed in to this desktop, where it's another than
        /// the one this is running as (an administrator's, whose password
        /// was given for a standard account: Windows then runs this as the
        /// administrator); null where they're the same. The data here is
        /// then the administrator's, not that of whoever is uninstalling.
        /// </summary>
        /// <returns>that account's name; null if they're the same, or it can't be told</returns>
        internal static string OtherAccount()
        {
            IntPtr user = IntPtr.Zero, domain = IntPtr.Zero;
            try
            {
                int bytes;
                if (!WTSQuerySessionInformation(IntPtr.Zero, CurrentSession, SessionUserName, out user, out bytes)) return null;
                if (!WTSQuerySessionInformation(IntPtr.Zero, CurrentSession, SessionDomainName, out domain, out bytes)) return null;
                string name = Marshal.PtrToStringUni(user);
                string from = Marshal.PtrToStringUni(domain);
                if (string.IsNullOrEmpty(name)) return null;
                using (var identity = WindowsIdentity.GetCurrent())
                {
                    try
                    {
                        var signedIn = (SecurityIdentifier)new NTAccount(from, name).Translate(typeof(SecurityIdentifier));
                        return signedIn.Equals(identity.User) ? null : name;
                    }
                    catch (Exception)
                    {
                        string full = string.IsNullOrEmpty(from) ? name : from + "\\" + name;
                        return string.Equals(full, identity.Name, StringComparison.OrdinalIgnoreCase) ? null : name;
                    }
                }
            }
            catch (Exception)
            {
                return null;
            }
            finally
            {
                if (user != IntPtr.Zero) WTSFreeMemory(user);
                if (domain != IntPtr.Zero) WTSFreeMemory(domain);
            }
        }

        const int CurrentSession = -1;
        const int SessionUserName = 5;
        const int SessionDomainName = 7;

        /// <summary>
        /// Reads one piece of information about a session on this computer
        /// (who's signed in to it, say).
        /// </summary>
        [DllImport("wtsapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        static extern bool WTSQuerySessionInformation(IntPtr server, int session, int what, out IntPtr buffer, out int bytes);

        /// <summary>Frees the memory WTSQuerySessionInformation gave.</summary>
        [DllImport("wtsapi32.dll")]
        static extern void WTSFreeMemory(IntPtr memory);

        /// <summary>
        /// The copy in the temporary folder, deleted a moment after it's
        /// closed (by Windows' command prompt, out of sight: a program can't
        /// delete itself while it runs).
        /// (Windows' own programs by their whole paths, from Windows' own
        /// folder: never a "ping" or "cmd" found in the folder it's run from,
        /// or by what the environment says, which anything of the user's can
        /// set or put there; this may be running as an administrator.)
        /// </summary>
        /// <param name="self">this program's file</param>
        static void CleanUpLater(string self)
        {
            string dir = System.IO.Path.GetDirectoryName(self);
            if (!System.IO.Path.GetFileName(dir).StartsWith(TempPrefix, StringComparison.Ordinal)) return;
            if (!Inside(self, TempRoot().TrimEnd('\\'))) return;
            try
            {
                string system = Environment.SystemDirectory;
                string cmd = System.IO.Path.Combine(system, "cmd.exe");
                string ping = System.IO.Path.Combine(system, "PING.EXE");
                var start = new ProcessStartInfo(cmd, "/d /s /c \"\"" + ping + "\" -n 3 127.0.0.1 >nul & rd /s /q \"" + dir + "\"\"");
                start.WorkingDirectory = system;
                start.UseShellExecute = false;
                start.CreateNoWindow = true;
                start.WindowStyle = ProcessWindowStyle.Hidden;
                Process.Start(start).Dispose();
            }
            catch (Exception)
            {
                // (Left in the temporary folder, for Windows to clear.)
            }
        }

        /// <summary>
        /// What would be removed, and the profile lists as they'd be after,
        /// written to `report`: nothing's changed.
        /// </summary>
        /// <param name="folder">the install's folder; null if none was found</param>
        /// <param name="report">the file to write</param>
        /// <returns>0; 1 if it failed (the error's written to the report too)</returns>
        static int DryRun(string folder, string report)
        {
            var text = new StringBuilder();
            try
            {
                text.Append("folder=").Append(folder ?? "(none)").Append("\r\n");
                if (folder != null)
                {
                    text.Append("installed=").Append(Installation.ProgramIn(folder) != null).Append("\r\n");
                    text.Append("helper=").Append(File.Exists(System.IO.Path.Combine(folder, "uninstall", "helper.exe"))).Append("\r\n");
                    var plan = UserData.Find(folder);
                    text.Append("hash=").Append(plan.Hash ?? "(none)").Append("\r\n");
                    text.Append("profile=").Append(plan.Profile ?? "(none)").Append("\r\n");
                    text.Append("local=").Append(plan.LocalProfile ?? "(none)").Append("\r\n");
                    text.Append("kept=").Append(plan.Kept ?? "(no: deleted if asked)").Append("\r\n");
                    text.Append("elevated=").Append(Elevated()).Append("\r\n");
                    foreach (string other in plan.Others) text.Append("also=").Append(other).Append("\r\n");
                    foreach (string file in plan.Files) text.Append("file=").Append(file).Append("\r\n");
                    foreach (string key in plan.HelloKeys) text.Append("hello=").Append(key).Append(Hello.Exists(key) ? " (there)" : " (none)").Append("\r\n");
                    string profiles, installs;
                    UserData.Edited(plan, out profiles, out installs);
                    text.Append("--- profiles.ini after\r\n").Append(profiles ?? "(unchanged)\r\n");
                    text.Append("--- installs.ini after\r\n").Append(installs ?? "(unchanged)\r\n");
                }
                File.WriteAllText(report, text.ToString(), new UTF8Encoding(false));
                return 0;
            }
            catch (Exception error)
            {
                File.WriteAllText(report, text + "error=" + error + "\r\n", new UTF8Encoding(false));
                return 1;
            }
        }
    }

    /// <summary>
    /// The uninstaller's window: Uninstall, whether the data's deleted too,
    /// the progress, and what was done.
    /// </summary>
    sealed class UninstallWindow : FrameWindow
    {
        readonly string folder;
        readonly UserData.Plan plan;

        /// <summary>
        /// The window asking whether to uninstall the copy in `folder`, its
        /// data looked for; or, with no copy there, saying so.
        /// </summary>
        /// <param name="folder">the install's folder; null if none was found</param>
        public UninstallWindow(string folder) : base("Mosaic Browser Uninstall")
        {
            this.folder = folder;
            var data = view.Part<CheckBox>("DataSwitch");
            data.Checked += (s, e) => view.Warn(true);
            data.Unchecked += (s, e) => view.Warn(false);
            if (folder == null || Installation.ProgramIn(folder) == null)
            {
                view.Problem("Mosaic Browser isn’t installed", folder == null ? "There’s no copy of Mosaic Browser on this computer to uninstall." : "There’s no copy of Mosaic Browser in " + folder + " to uninstall.", false);
                view.Actions("Close", null);
                primary = Close;
                return;
            }
            plan = UserData.Find(folder);
            Ask();
        }

        /// <summary>
        /// The first screen: Uninstall or Cancel, and whether the data's
        /// deleted too.
        /// </summary>
        void Ask()
        {
            view.Uninstalling(folder, plan);
            view.Show("Uninstall");
            view.Actions("Uninstall", "Cancel");
            primary = Uninstall;
            secondary = Close;
        }

        /// <summary>
        /// Uninstalls: Firefox's uninstaller run, the bar moving by the files
        /// gone; then, if asked and it isn't kept, the data deleted. Then the
        /// Done screen, or the problem there was.
        /// </summary>
        async void Uninstall()
        {
            if (busy) return;
            bool deleting = view.Part<CheckBox>("DataSwitch").IsChecked == true && plan != null && plan.Profile != null && plan.Kept == null;
            Busy(true);
            view.Part<TextBlock>("ProgressTitle").Text = "Uninstalling Mosaic Browser";
            Detail("Getting ready…");
            view.Progress(0);
            view.Show("Progress");
            view.Actions(null, null);
            var ticking = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(100) };
            SetupException problem = null;
            List<string> left = null;
            try
            {
                if (Installation.IsRunning(folder))
                {
                    Detail("Waiting for Mosaic Browser to close…");
                    string waitFor = folder;
                    if (!await Task.Run(() => Installation.WaitClosed(waitFor, TimeSpan.FromSeconds(3))))
                    {
                        throw new SetupException("Close Mosaic Browser to go on", "It’s still open. Close every one of its windows, then try again.");
                    }
                }
                string helper = System.IO.Path.Combine(folder, "uninstall", "helper.exe");
                if (!File.Exists(helper))
                {
                    throw new SetupException("Mosaic Browser couldn’t be uninstalled", "Its uninstaller is missing (" + helper + "). Installing Mosaic Browser again, then uninstalling it, puts that right.");
                }

                // The bar: by the files gone from the folder, after a start
                // of its own (Firefox's uninstaller does some tidying first).
                var removal = new Removal(folder, helper);
                double span = deleting ? 0.88 : 0.97;
                var started = DateTime.UtcNow;
                double shown = 0;
                ticking.Tick += (s, e) =>
                {
                    double seconds = (DateTime.UtcNow - started).TotalSeconds;
                    double target = Math.Max(Math.Min(0.1, seconds / 12 * 0.1), span * removal.Done);
                    shown += (target - shown) * 0.3;
                    view.Progress(shown);
                };
                ticking.Start();
                Detail("Removing Mosaic Browser…");
                string failed = await Task.Run(() => removal.Run());
                ticking.Stop();
                if (failed != null) throw new SetupException("Mosaic Browser couldn’t be uninstalled", failed);
                if (deleting)
                {
                    Detail("Deleting your data…");
                    view.Progress(Math.Max(shown, span));
                    var deleteFrom = plan;
                    left = await Task.Run(() => UserData.Delete(deleteFrom));
                }
                view.Progress(1);
                await Task.Delay(400);
            }
            catch (SetupException error)
            {
                problem = error;
            }
            catch (Exception error)
            {
                problem = new SetupException("Mosaic Browser couldn’t be uninstalled", error.Message);
            }
            finally
            {
                ticking.Stop();
                Busy(false);
            }
            if (problem != null)
            {
                view.Problem(problem.Title, problem.Message, problem.Title.StartsWith("Close Mosaic Browser", StringComparison.Ordinal));
                view.Actions("Try again", "Cancel");
                primary = Uninstall;
                secondary = Close;
                return;
            }
            view.Part<TextBlock>("DoneTitle").Text = "Mosaic Browser is uninstalled";
            view.Part<TextBlock>("DoneDetail").Text = DoneText(deleting, left);
            view.Show("Done");
            view.Actions("Close", null);
            primary = Close;
            secondary = null;
        }

        /// <summary>
        /// What the Done screen says of the data: kept, deleted, or what of
        /// it couldn't be deleted.
        /// </summary>
        /// <param name="deleted">whether the data was to be deleted</param>
        /// <param name="left">what couldn't be deleted (null or empty: nothing)</param>
        /// <returns>the screen's text</returns>
        public static string DoneText(bool deleted, List<string> left)
        {
            if (!deleted) return "Your data is kept, so it’ll all be there if you install Mosaic Browser again.";
            if (left == null || left.Count == 0) return "Everything it kept for your Windows account is deleted too.";
            return "Some of your data couldn’t be deleted. Delete what’s left yourself:\n" + string.Join("\n", left);
        }
    }

    /// <summary>
    /// Firefox's uninstaller, run silently, watched until it's done. It hands
    /// the work to a copy of itself in the temporary folder (Un_A.exe; Au_.exe
    /// from older versions of the tool it's made with) and
    /// returns at once, so what's watched is the folder: done once its
    /// uninstall folder, which goes last, has gone. It asks Windows for an
    /// administrator's permission itself, where the folder needs it; refused,
    /// it stops without a word, and nothing goes from the folder.
    /// </summary>
    sealed class Removal
    {
        readonly string folder;
        readonly string helper;
        readonly int before;
        int left;

        /// <summary>
        /// The removal of the copy in `folder`, not yet begun: its files
        /// counted, to tell later how many have gone.
        /// </summary>
        /// <param name="folder">the install's folder</param>
        /// <param name="helper">Firefox's uninstaller's file (helper.exe)</param>
        public Removal(string folder, string helper)
        {
            this.folder = folder;
            this.helper = helper;
            before = Count(folder);
            left = before;
        }

        /// <summary>How far it's got (0 to 1), by the files gone.</summary>
        public double Done
        {
            get { return before > 0 ? Math.Max(0, Math.Min(1, 1 - Volatile.Read(ref left) / (double)before)) : 0; }
        }

        /// <summary>Null once it's done; or why it isn't.</summary>
        /// <returns>null once it's done; otherwise what to tell the user</returns>
        public string Run()
        {
            const string stopped = "It stopped before it was done. If Windows asked for permission, it may not have been given. Try again.";
            var start = new ProcessStartInfo(helper, "/S");
            start.UseShellExecute = true;
            // (Not from its own folder: what it starts would be in a folder
            // it has to delete.)
            start.WorkingDirectory = System.IO.Path.GetTempPath();
            // (With an administrator's rights, its temporary files where
            // only administrators can write: it runs a copy of itself from
            // there, with those rights too.)
            string safe = Uninstaller.HelperTemp();
            if (safe != null)
            {
                start.UseShellExecute = false;
                start.WorkingDirectory = safe;
                start.EnvironmentVariables["TEMP"] = safe;
                start.EnvironmentVariables["TMP"] = safe;
            }
            Process process;
            try
            {
                process = Process.Start(start);
            }
            catch (Win32Exception error)
            {
                if (error.NativeErrorCode == 1223) return stopped;
                throw;
            }
            using (process)
            {
                var began = DateTime.UtcNow;
                var changed = DateTime.UtcNow;
                int last = before;
                string uninstall = System.IO.Path.Combine(folder, "uninstall");
                string main = Installation.ProgramIn(folder) ?? System.IO.Path.Combine(folder, Installation.Program);
                while (true)
                {
                    Thread.Sleep(250);
                    int now = Count(folder);
                    Volatile.Write(ref left, now);
                    if (now != last)
                    {
                        last = now;
                        changed = DateTime.UtcNow;
                    }
                    if (!Directory.Exists(uninstall) || !Directory.Exists(folder)) break;
                    // (Nothing running and nothing changing: it's stopped.)
                    if (process.HasExited && !Busy() && DateTime.UtcNow - changed > TimeSpan.FromSeconds(15))
                    {
                        return File.Exists(main) ? stopped : null;
                    }
                    if (DateTime.UtcNow - began > TimeSpan.FromMinutes(5)) return "It’s taking far longer than it should. Try again, or restart the computer and try then.";
                }
                // (Its last steps, after the folder: Windows' list of apps.)
                var until = DateTime.UtcNow + TimeSpan.FromSeconds(10);
                while (Busy() && DateTime.UtcNow < until) Thread.Sleep(200);
                return File.Exists(main) ? stopped : null;
            }
        }

        /// <summary>
        /// Whether Firefox's uninstaller is still at work (its copy in the
        /// temporary folder: Un_A.exe, or Un_B.exe and on if that's taken).
        /// </summary>
        /// <returns>true while a process of one of those names is running</returns>
        static bool Busy()
        {
            bool busy = false;
            foreach (var p in Process.GetProcesses())
            {
                string name = p.ProcessName;
                if (name == "Au_" || (name.Length == 4 && name.StartsWith("Un_", StringComparison.Ordinal) && char.IsUpper(name[3]))) busy = true;
                p.Dispose();
            }
            return busy;
        }

        /// <summary>How many files are in `folder`, and in the folders within it.</summary>
        /// <param name="folder">the folder counted</param>
        /// <returns>the number of files; 0 if it isn't there, or can't be read</returns>
        public static int Count(string folder)
        {
            try
            {
                return Directory.Exists(folder) ? Directory.EnumerateFiles(folder, "*", SearchOption.AllDirectories).Count() : 0;
            }
            catch (Exception)
            {
                return 0;
            }
        }
    }

    /// <summary>
    /// What Mosaic Browser keeps on this computer: its install's own profile
    /// (Firefox gives each install one, in %APPDATA%\Mozilla\Firefox, named
    /// in profiles.ini and installs.ini by the install's hash, which Windows
    /// keeps in TaskBarIDs), the same profile's cache in %LOCALAPPDATA%, and
    /// the vault's Windows Hello key (named by the profile's folder:
    /// browser/content/modules/Vault.sys.mjs). Everything else of ours is in
    /// the profile: history, passwords and cards (the vault), bookmarks,
    /// cookies, sandboxes, Tor's state, settings, a downloaded update.
    /// Downloaded files are the user's, wherever they are: not touched.
    ///
    /// Found before uninstalling (Firefox's uninstaller forgets the hash).
    /// Never deleted: a profile another install uses too (the user's own
    /// Firefox, say), or one outside Firefox's Profiles folder.
    /// </summary>
    static class UserData
    {
        /// <summary>
        /// What was found of an install's data, and so what deleting it would
        /// remove: its folders, files and Windows Hello keys, or why it's kept.
        /// </summary>
        public sealed class Plan
        {
            public string Hash;
            public string Root;          // %APPDATA%\Mozilla\Firefox
            public string LocalRoot;     // %LOCALAPPDATA%\Mozilla\Firefox
            public string Profile;       // the profile's folder, in full
            public string LocalProfile;  // its cache's
            public string Kept;          // why it isn't deleted, if it isn't
            public List<string> Others = new List<string>();    // other folders of this install's (its background tasks')
            public List<string> HelloKeys = new List<string>(); // names its Windows Hello key may have
            public List<string> Files = new List<string>();     // files of its profiles' group (their database, their pictures, their taskbar ids)
        }

        /// <summary>
        /// The data of the install in `folder`, found from Firefox's lists in
        /// this Windows account's folders: all of it kept if this is running
        /// as another account than the one signed in.
        /// </summary>
        /// <param name="folder">the install's folder</param>
        /// <returns>what was found (its Profile null if no data was)</returns>
        public static Plan Find(string folder)
        {
            var plan = FindIn(
                System.IO.Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Mozilla", "Firefox"),
                System.IO.Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Mozilla", "Firefox"),
                HashOf(folder));
            // (Run as another account than the one signed in: what's found
            // here is that account's, not the data of whoever is
            // uninstalling. None of it deleted.)
            string other = Uninstaller.OtherAccount();
            if (other != null)
            {
                plan.Kept = "Windows is running this as another account (" + WindowsIdentity.GetCurrent().Name + "), so the data " + other + " keeps can’t be reached from here. Everyone’s data is kept.";
            }
            return plan;
        }

        /// <summary>The same, for the install with `hash`, from the lists in `root`.</summary>
        /// <param name="root">Firefox's folder in %APPDATA%, where its lists are</param>
        /// <param name="localRoot">its folder in %LOCALAPPDATA%, where the caches are</param>
        /// <param name="hash">the install's hash; null if it has none</param>
        /// <returns>what was found (its Profile null if no data was)</returns>
        public static Plan FindIn(string root, string localRoot, string hash)
        {
            var plan = new Plan();
            plan.Root = root;
            plan.LocalRoot = localRoot;
            plan.Hash = hash;
            if (plan.Hash == null) return plan;
            var profiles = Ini.Read(System.IO.Path.Combine(plan.Root, "profiles.ini"));
            var installs = Ini.Read(System.IO.Path.Combine(plan.Root, "installs.ini"));
            string path = profiles != null ? profiles.Get("Install" + plan.Hash, "Default") : null;
            if (path == null && installs != null) path = installs.Get(plan.Hash, "Default");
            if (path == null) return plan;
            plan.Profile = Resolve(plan.Root, path);
            plan.LocalProfile = System.IO.Path.IsPathRooted(path) ? null : Resolve(plan.LocalRoot, path);

            string within = System.IO.Path.Combine(plan.Root, "Profiles") + "\\";
            if (!plan.Profile.StartsWith(within, StringComparison.OrdinalIgnoreCase) || plan.Profile.Length <= within.Length)
            {
                plan.Kept = "Its data is in a folder of your own choosing (" + plan.Profile + "), so it’s kept.";
            }
            else if (SharedWith(profiles, "Install", plan) || SharedWith(installs, "", plan))
            {
                plan.Kept = "Another copy of Firefox on this computer uses the same data, so it’s kept.";
            }

            // Its background tasks' profiles (Firefox's, named by the hash).
            if (profiles != null)
            {
                foreach (var line in profiles.Lines("BackgroundTasksProfiles"))
                {
                    // (Only a folder of the install's own, named as Firefox
                    // names them, "<salt>.MozillaBackgroundTask-<hash>-<task>":
                    // never another profile's, whatever the line says.)
                    if (!line.Key.StartsWith("MozillaBackgroundTask-" + plan.Hash + "-", StringComparison.OrdinalIgnoreCase)) continue;
                    if (line.Value.IndexOfAny(new[] { '/', '\\', ':' }) >= 0) continue;
                    if (line.Value.IndexOf(".MozillaBackgroundTask-" + plan.Hash + "-", StringComparison.OrdinalIgnoreCase) <= 0) continue;
                    foreach (string where in new[] { plan.Root, plan.LocalRoot })
                    {
                        string other = Resolve(where, System.IO.Path.Combine("Profiles", line.Value));
                        if (other.StartsWith(System.IO.Path.Combine(where, "Profiles") + "\\", StringComparison.OrdinalIgnoreCase)) plan.Others.Add(other);
                    }
                }
            }

            // Its other profiles (the browser's profile button: Firefox's
            // profiles, kept as a group), each a folder of its own.
            var roots = new List<string> { plan.Profile };
            if (plan.Kept == null && profiles != null) AddGroup(plan, profiles, roots);
            if (plan.Kept == null) AddTaskbarIds(plan);

            // Each one's vault's key's name: the account's, and the profile's
            // folder's (as Firefox writes it), hashed. Each way it may be written.
            string sid = WindowsIdentity.GetCurrent().User.Value;
            foreach (string profile in roots)
            {
                foreach (string form in new[] { profile, LongPath(profile) }.Where(f => f != null).Distinct(StringComparer.Ordinal))
                {
                    string name = sid + "//Mosaic/" + Suffix(form) + "/vault";
                    if (!plan.HelloKeys.Contains(name)) plan.HelloKeys.Add(name);
                }
            }
            return plan;
        }

        /// <summary>
        /// The group the install's profile is in, if it's in one (its StoreID in
        /// profiles.ini): the other profiles' folders, from the list the
        /// browser keeps beside the group's database ("&lt;StoreID&gt;.mosaic.json":
        /// browser/content/modules/Profiles.sys.mjs), added to plan.Others (and
        /// their roaming folders to `roots`); their pictures, the database and
        /// the list to plan.Files. Only folders in Firefox's Profiles folders,
        /// and none profiles.ini names (another profile's, whatever the list says).
        /// </summary>
        /// <param name="plan">what's been found so far, added to</param>
        /// <param name="profiles">profiles.ini, as read</param>
        /// <param name="roots">the profiles' roaming folders, added to</param>
        static void AddGroup(Plan plan, Ini profiles, List<string> roots)
        {
            string store = null;
            var named = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (string section in profiles.Names)
            {
                if (section == null || !section.StartsWith("Profile", StringComparison.OrdinalIgnoreCase)) continue;
                string path = profiles.Get(section, "Path");
                if (path == null) continue;
                string folder;
                try { folder = Resolve(plan.Root, path); } catch (Exception) { continue; }
                named.Add(folder);
                string id = profiles.Get(section, "StoreID");
                if (id != null && Regex.IsMatch(id, "^[0-9A-Fa-f]{8}$") && string.Equals(folder, plan.Profile, StringComparison.OrdinalIgnoreCase)) store = id;
            }
            if (store == null) return;
            string groups = System.IO.Path.Combine(plan.Root, "Profile Groups");
            string text = null;
            try { text = File.ReadAllText(System.IO.Path.Combine(groups, store + ".mosaic.json"), Encoding.UTF8); } catch (Exception) { }
            if (text != null)
            {
                foreach (Match m in Regex.Matches(text, "\"(path|local|avatar)\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\""))
                {
                    string kind = m.Groups[1].Value, value;
                    try { value = Regex.Unescape(m.Groups[2].Value); } catch (Exception) { continue; }
                    if (kind == "avatar")
                    {
                        if (Regex.IsMatch(value, "^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}$")) plan.Files.Add(System.IO.Path.Combine(groups, "avatars", value));
                        continue;
                    }
                    string where = kind == "path" ? plan.Root : plan.LocalRoot;
                    string folder;
                    try { folder = Resolve(where, value); } catch (Exception) { continue; }
                    if (!folder.StartsWith(System.IO.Path.Combine(where, "Profiles") + "\\", StringComparison.OrdinalIgnoreCase)) continue;
                    if (named.Contains(folder) && !string.Equals(folder, plan.Profile, StringComparison.OrdinalIgnoreCase)) continue;
                    if (folder.IndexOf(".MozillaBackgroundTask-", StringComparison.OrdinalIgnoreCase) >= 0) continue;
                    if (!plan.Others.Contains(folder, StringComparer.OrdinalIgnoreCase)) plan.Others.Add(folder);
                    if (kind == "path" && !roots.Contains(folder, StringComparer.OrdinalIgnoreCase)) roots.Add(folder);
                }
            }
            foreach (string suffix in new[] { ".sqlite", ".sqlite-wal", ".sqlite-shm", ".mosaic.json", ".mosaic.json.tmp" })
            {
                plan.Files.Add(System.IO.Path.Combine(groups, store + suffix));
            }
        }

        /// <summary>
        /// Its profiles' taskbar buttons' ids, noted for the installer beside
        /// the groups ("Profile Groups\Taskbar\&lt;shortcut&gt;.aumid":
        /// Profiles.sys.mjs), to plan.Files: only this install's, each
        /// "&lt;hash&gt;.Profile&lt;id&gt;" (the folder's shared with any other install).
        /// </summary>
        /// <param name="plan">what's been found so far, added to</param>
        static void AddTaskbarIds(Plan plan)
        {
            string[] notes;
            try { notes = Directory.GetFiles(System.IO.Path.Combine(plan.Root, "Profile Groups", "Taskbar"), "*.aumid"); } catch (Exception) { return; }
            foreach (string note in notes)
            {
                string id;
                try { id = File.ReadAllText(note, Encoding.UTF8); } catch (Exception) { continue; }
                if (id.StartsWith(plan.Hash + ".Profile", StringComparison.OrdinalIgnoreCase)) plan.Files.Add(note);
            }
        }

        /// <summary>The install's hash, as Firefox's installer keeps it.</summary>
        /// <param name="folder">the install's folder, with no backslash at its end</param>
        /// <returns>the hash; null if Windows' registry has none for that folder</returns>
        static string HashOf(string folder)
        {
            foreach (var hive in new[] { RegistryHive.CurrentUser, RegistryHive.LocalMachine })
            {
                foreach (var view in new[] { RegistryView.Registry64, RegistryView.Registry32 })
                {
                    try
                    {
                        using (var root = RegistryKey.OpenBaseKey(hive, view))
                        using (var ids = root.OpenSubKey(@"Software\Mozilla\Firefox\TaskBarIDs"))
                        {
                            if (ids == null) continue;
                            foreach (string name in ids.GetValueNames())
                            {
                                if (!string.Equals(name.TrimEnd('\\'), folder, StringComparison.OrdinalIgnoreCase)) continue;
                                string hash = ids.GetValue(name) as string;
                                if (hash != null && Regex.IsMatch(hash, "^[0-9A-Fa-f]{8,32}$")) return hash;
                            }
                        }
                    }
                    catch (Exception)
                    {
                        // (A key that can't be read: looked for elsewhere.)
                    }
                }
            }
            return null;
        }

        /// <summary>
        /// A path from one of Firefox's lists, in full: under `root` unless
        /// it's a whole path itself, its slashes Windows' own.
        /// </summary>
        /// <param name="root">the folder a relative path is under</param>
        /// <param name="path">the path, as the list has it</param>
        /// <returns>the full path, with no backslash at its end</returns>
        static string Resolve(string root, string path)
        {
            return System.IO.Path.GetFullPath(System.IO.Path.IsPathRooted(path) ? path : System.IO.Path.Combine(root, path.Replace('/', '\\'))).TrimEnd('\\');
        }

        /// <summary>
        /// Whether another install in one of Firefox's lists has the plan's
        /// profile as its own (its Default).
        /// </summary>
        /// <param name="ini">profiles.ini or installs.ini; null if there's none</param>
        /// <param name="prefix">what comes before an install's hash in its section's name</param>
        /// <param name="plan">the install's plan: its hash and its profile</param>
        /// <returns>true if another install's section names the same profile</returns>
        static bool SharedWith(Ini ini, string prefix, Plan plan)
        {
            if (ini == null) return false;
            foreach (string name in ini.Names)
            {
                if (name == null || !name.StartsWith(prefix, StringComparison.OrdinalIgnoreCase) || name.StartsWith("Profile", StringComparison.OrdinalIgnoreCase)) continue;
                if (string.Equals(name, prefix + plan.Hash, StringComparison.OrdinalIgnoreCase)) continue;
                string other = ini.Get(name, "Default");
                if (other == null || prefix == "" && name.Equals("General", StringComparison.OrdinalIgnoreCase)) continue;
                try
                {
                    if (string.Equals(Resolve(plan.Root, other), plan.Profile, StringComparison.OrdinalIgnoreCase)) return true;
                }
                catch (Exception)
                {
                    // (Not a path: not this profile.)
                }
            }
            return false;
        }

        /// <summary>
        /// What a profile's vault's key is named by: the start of the SHA-256
        /// of its folder's path (as UTF-8).
        /// </summary>
        /// <param name="profile">the profile's folder, as written</param>
        /// <returns>the hash's first 8 bytes, in hex, lower case</returns>
        static string Suffix(string profile)
        {
            using (var sha = SHA256.Create())
            {
                byte[] digest = sha.ComputeHash(Encoding.UTF8.GetBytes(profile));
                var hex = new StringBuilder();
                for (int i = 0; i < 8; i++) hex.Append(digest[i].ToString("x2"));
                return hex.ToString();
            }
        }

        /// <summary>Gives a path in its long form, each name in it written in full.</summary>
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
        static extern int GetLongPathName(string path, StringBuilder into, int size);

        /// <summary>
        /// `path` with any short names in it (PROGRA~1) written in full, as
        /// Windows has them.
        /// </summary>
        /// <param name="path">a path that's there</param>
        /// <returns>the long path; null if Windows can't give it, or it's too long</returns>
        static string LongPath(string path)
        {
            var into = new StringBuilder(1024);
            int n = GetLongPathName(path, into, into.Capacity);
            return n > 0 && n < into.Capacity ? into.ToString() : null;
        }

        /// <summary>
        /// profiles.ini and installs.ini as they'd be without this install:
        /// its entries gone, and (unless it's kept) its profile's, the
        /// others numbered on from 0 as Firefox reads them. Null: unchanged.
        /// </summary>
        /// <param name="plan">what was found of the install's data</param>
        /// <param name="profilesText">profiles.ini's new text; null if it's unchanged</param>
        /// <param name="installsText">installs.ini's new text; null if it's unchanged</param>
        /// <param name="through">what the lists are read through, as they're deleted from; null: by their paths</param>
        public static void Edited(Plan plan, out string profilesText, out string installsText, ByHandle through = null)
        {
            profilesText = null;
            installsText = null;
            if (plan.Hash == null) return;
            var profiles = ListAt(System.IO.Path.Combine(plan.Root, "profiles.ini"), through);
            if (profiles != null)
            {
                string before = profiles.ToString();
                profiles.Remove("Install" + plan.Hash);
                profiles.RemoveLines("BackgroundTasksProfiles", line => line.Key.StartsWith("MozillaBackgroundTask-" + plan.Hash + "-", StringComparison.OrdinalIgnoreCase));
                if (plan.Profile != null && plan.Kept == null)
                {
                    var numbered = new List<KeyValuePair<int, string>>();
                    foreach (string name in profiles.Names)
                    {
                        var m = name == null ? null : Regex.Match(name, "^Profile([0-9]+)$");
                        if (m != null && m.Success) numbered.Add(new KeyValuePair<int, string>(int.Parse(m.Groups[1].Value), name));
                    }
                    int gone = -1;
                    foreach (var p in numbered)
                    {
                        string path = profiles.Get(p.Value, "Path");
                        if (path == null) continue;
                        bool relative = profiles.Get(p.Value, "IsRelative") != "0";
                        string full;
                        try { full = relative ? Resolve(plan.Root, path) : Resolve("", path); } catch (Exception) { continue; }
                        if (!string.Equals(full, plan.Profile, StringComparison.OrdinalIgnoreCase)) continue;
                        gone = p.Key;
                        profiles.Remove(p.Value);
                        break;
                    }
                    if (gone >= 0)
                    {
                        foreach (var p in numbered.Where(p => p.Key > gone).OrderBy(p => p.Key))
                        {
                            profiles.Rename(p.Value, "Profile" + (p.Key - 1));
                        }
                    }
                }
                string after = profiles.ToString();
                if (after != before) profilesText = after;
            }
            var installs = ListAt(System.IO.Path.Combine(plan.Root, "installs.ini"), through);
            if (installs != null && installs.Remove(plan.Hash)) installsText = installs.ToString();
        }

        /// <summary>One of Firefox's lists, read by its path or through `through`.</summary>
        /// <param name="path">the list's file</param>
        /// <param name="through">what it's read through; null: by its path</param>
        /// <returns>the list, taken apart; null if there's no such file</returns>
        static Ini ListAt(string path, ByHandle through)
        {
            if (through == null) return Ini.Read(path);
            string text = through.ReadText(path);
            return text == null ? null : Ini.Parse(text);
        }

        /// <summary>
        /// Deleted: what's left, if anything (folders and files that couldn't
        /// be, a Windows Hello key, the profile lists' entries).
        /// </summary>
        /// <param name="plan">what was found of the install's data</param>
        /// <returns>what couldn't be deleted or changed; empty if nothing's left</returns>
        public static List<string> Delete(Plan plan)
        {
            return Delete(plan, Uninstaller.Elevated());
        }

        /// <summary>
        /// The same, said how: `strict` with an administrator's rights
        /// (ByHandle: nothing reached through a link).
        /// </summary>
        /// <param name="plan">what was found of the install's data</param>
        /// <param name="strict">whether a link on the way to something keeps it from being touched</param>
        /// <returns>what couldn't be deleted or changed; empty if nothing's left</returns>
        internal static List<string> Delete(Plan plan, bool strict)
        {
            var left = new List<string>();
            if (plan.Profile == null || plan.Kept != null) return left;
            var files = new ByHandle(strict);
            // (A key that couldn't be deleted is said, as a folder is: it's
            // not "all deleted" then. One never made isn't there to delete.)
            bool keyLeft = false;
            foreach (string key in plan.HelloKeys)
            {
                try { if (!Hello.Delete(key)) keyLeft = true; } catch (Exception) { keyLeft = true; }
            }
            if (keyLeft) left.Add("Windows Hello’s key for its saved passwords (it opens nothing without them)");
            var folders = new List<string> { plan.Profile };
            if (plan.LocalProfile != null) folders.Add(plan.LocalProfile);
            folders.AddRange(plan.Others);
            // (And their crash reports, which the browser keeps in Temp, a
            // folder for each profile: Mosaic.sys.mjs.)
            string temp = System.IO.Path.GetTempPath();
            foreach (string profile in new List<string> { plan.Profile }.Concat(plan.Others).ToList())
            {
                string leaf = System.IO.Path.GetFileName((profile ?? "").TrimEnd('\\'));
                if (string.IsNullOrEmpty(leaf) || leaf.IndexOfAny(System.IO.Path.GetInvalidFileNameChars()) >= 0) continue;
                folders.Add(System.IO.Path.Combine(temp, "mosaic-minidumps-" + leaf));
            }
            foreach (string folder in folders.Distinct(StringComparer.OrdinalIgnoreCase))
            {
                if (!DeleteFolder(files, folder)) left.Add(folder);
            }
            // (What's said to be left is what's still there, looked for by
            // its path: only said, nothing's done by it.)
            foreach (string file in plan.Files)
            {
                if (files.DeleteFile(file) != ByHandle.Outcome.Gone && File.Exists(file)) left.Add(file);
            }
            // (The taskbar ids' folder too, once no install's are in it.)
            files.DeleteEmpty(System.IO.Path.Combine(plan.Root, "Profile Groups", "Taskbar"));
            // (The lists that can't be read or rewritten now: their entries
            // said to be left, the uninstalling done all the same.)
            try
            {
                string profiles, installs;
                Edited(plan, out profiles, out installs, files);
                if (profiles != null && !files.WriteText(System.IO.Path.Combine(plan.Root, "profiles.ini"), profiles)) left.Add(System.IO.Path.Combine(plan.Root, "profiles.ini") + " (its entry)");
                if (installs != null && !files.WriteText(System.IO.Path.Combine(plan.Root, "installs.ini"), installs)) left.Add(System.IO.Path.Combine(plan.Root, "installs.ini") + " (its entry)");
            }
            catch (Exception)
            {
                left.Add(System.IO.Path.Combine(plan.Root, "profiles.ini") + " (its entry)");
            }
            return left;
        }

        /// <summary>
        /// A folder, whole, tried a few times (a file still held a moment
        /// after the browser closed, or by Windows' indexing); whether it's gone.
        /// A link in it (a junction, say) goes, not what it leads to.
        /// </summary>
        /// <param name="files">what it's deleted through</param>
        /// <param name="folder">the folder to delete</param>
        /// <returns>true if it's gone, or was never there; false if it's still there</returns>
        static bool DeleteFolder(ByHandle files, string folder)
        {
            for (int attempt = 0; attempt < 4; attempt++)
            {
                var outcome = files.DeleteTree(folder);
                if (outcome == ByHandle.Outcome.Gone) return true;
                if (outcome == ByHandle.Outcome.Link) break;
                if (attempt < 3) Thread.Sleep(600);
            }
            // (Only said, as above.)
            return !Directory.Exists(folder);
        }
    }

    /// <summary>
    /// Files and folders reached by handle, for what's deleted and rewritten
    /// of the user's data. The folder a thing is in is opened once; the thing
    /// by its name from that folder, as itself (a link, a junction say, is
    /// opened, not what it leads to); and all that follows is done to what
    /// was opened: what's in a folder is listed from it and opened from it,
    /// each thing deleted by its own handle, a file put in place by a rename
    /// within the folder it was made in. No path is gone down a second time,
    /// so nothing put in a folder's place between its being looked at and
    /// its being used is followed anywhere.
    ///
    /// With an administrator's rights (`strict`) the folder itself is reached
    /// the same way, a name at a time from its drive, and not at all if a
    /// link is on the way: a program of the user's could point a folder of
    /// theirs anywhere, to have what only an administrator may delete or
    /// write deleted or written for it. Without them it's opened by its
    /// path, links and all, as the user's own programs could.
    /// </summary>
    sealed class ByHandle
    {
        /// <summary>What became of something that was to be deleted.</summary>
        public enum Outcome
        {
            Gone, // deleted, or not there to delete (nor is a file where a folder was meant, or a folder where a file was)
            Link, // not looked at: a link's on the way to it (with an administrator's rights)
            Left, // still there: it, or something in it, couldn't be deleted this time
        }

        const uint ListFolder = 0x1, ReadData = 0x1, WriteData = 0x2, AppendData = 0x4, ReadAttributes = 0x80, WriteAttributes = 0x100;
        const uint DeleteAccess = 0x00010000, Synchronize = 0x00100000;
        const uint ShareAll = 7;
        const uint OpenIt = 1, CreateIt = 2;
        const uint FolderOnly = 0x1, Synchronous = 0x20, FileOnly = 0x40, AsItself = 0x00200000;
        const uint AnyCase = 0x40, NoLinks = 0x1000;
        const uint ReadOnly = 0x1, IsFolder = 0x10, Normal = 0x80, IsLink = 0x400;
        // (What of a file's attributes can be set: read-only, hidden, system, archive, normal, temporary, offline, not indexed.)
        const uint Settable = 0x31A7;
        const int NotFound = unchecked((int)0xC0000034), PathNotFound = unchecked((int)0xC000003A), NotAFolder = unchecked((int)0xC0000103);
        const int InvalidParameter = unchecked((int)0xC000000D), AccessDenied = unchecked((int)0xC0000022), LinkMet = unchecked((int)0xC000050B);
        const int BasicInfo = 0, DispositionInfo = 4, FolderListing = 10, FolderListingAnew = 11, DispositionInfoEx = 21;
        const int RenameInformation = 10;
        const int Batch = 64 * 1024;
        static readonly char[] NotInAName = { '\\', '/', ':' };

        readonly bool strict;

        /// <summary>
        /// How many folders deep into a folder it goes (far more than any
        /// of ours are); a folder deeper than that is left, and so those
        /// it's in.
        /// </summary>
        public int Deepest = 256;

        readonly bool plain;

        /// <summary>Files and folders reached by handle.</summary>
        /// <param name="strict">whether a link on the way to a folder keeps it from being opened (with an administrator's rights)</param>
        /// <param name="plain">whether things are deleted Windows' older way only, as on a drive that hasn't the newer one (the checks try both)</param>
        public ByHandle(bool strict, bool plain = false)
        {
            this.strict = strict;
            this.plain = plain;
        }

        /// <summary>
        /// A folder deleted with all that's in it. A link in it goes, not
        /// what it leads to; so does the folder itself, if it's one.
        /// </summary>
        /// <param name="path">the folder</param>
        /// <returns>what became of it</returns>
        public Outcome DeleteTree(string path)
        {
            return Delete(path, true, true);
        }

        /// <summary>A folder deleted if nothing's in it.</summary>
        /// <param name="path">the folder</param>
        /// <returns>what became of it (Left: something's in it)</returns>
        public Outcome DeleteEmpty(string path)
        {
            return Delete(path, true, false);
        }

        /// <summary>A file deleted (a link: itself, not what it leads to).</summary>
        /// <param name="path">the file</param>
        /// <returns>what became of it</returns>
        public Outcome DeleteFile(string path)
        {
            return Delete(path, false, false);
        }

        /// <summary>
        /// The text of a file, read as File.ReadAllText reads it (UTF-8, or
        /// what its first bytes say). With an administrator's rights, not a
        /// link's.
        /// </summary>
        /// <param name="path">the file</param>
        /// <returns>its text; null if there's no such file</returns>
        /// <exception cref="IOException">it can't be read, or a link's on the way to it</exception>
        public string ReadText(string path)
        {
            string name;
            Outcome why;
            using (var within = Above(path, out name, out why))
            {
                if (within == null)
                {
                    if (why == Outcome.Gone) return null;
                    throw new IOException(why == Outcome.Link ? "A link is on the way to " + path : path + " can’t be reached");
                }
                int status;
                using (var file = In(within, name, ReadData | ReadAttributes, FileOnly, OpenIt, !strict, out status))
                {
                    if (file == null)
                    {
                        if (NotThere(status)) return null;
                        throw new IOException(path + " can’t be opened (" + status.ToString("X8") + ")");
                    }
                    uint attributes;
                    if (strict && (!Look(file, out attributes) || (attributes & IsLink) != 0)) throw new IOException(path + " is a link");
                    var bytes = new MemoryStream();
                    var some = new byte[16 * 1024];
                    while (true)
                    {
                        int read;
                        if (!ReadFile(file, some, some.Length, out read, IntPtr.Zero)) throw new IOException(path + " can’t be read", new Win32Exception());
                        if (read == 0) break;
                        bytes.Write(some, 0, read);
                    }
                    bytes.Position = 0;
                    using (var reader = new StreamReader(bytes, Encoding.UTF8, true)) return reader.ReadToEnd();
                }
            }
        }

        /// <summary>
        /// A file written whole (as UTF-8) beside where it's to be, then put
        /// in the old one's place by a rename within that folder.
        /// </summary>
        /// <param name="path">the file to write</param>
        /// <param name="text">its new text</param>
        /// <returns>true if it's in place; false if not (the old file's as it was)</returns>
        public bool WriteText(string path, string text)
        {
            try
            {
                string name;
                Outcome why;
                using (var within = Above(path, out name, out why))
                {
                    if (within == null) return false;
                    string spare = name + ".mosaic-" + Guid.NewGuid().ToString("N").Substring(0, 6);
                    int status;
                    using (var file = In(within, spare, WriteData | AppendData | DeleteAccess | ReadAttributes, FileOnly, CreateIt, false, out status))
                    {
                        if (file == null) return false;
                        bool placed = false;
                        try
                        {
                            byte[] bytes = new UTF8Encoding(false).GetBytes(text);
                            int written = 0;
                            if (bytes.Length > 0 && (!WriteFile(file, bytes, bytes.Length, out written, IntPtr.Zero) || written != bytes.Length)) return false;
                            if (!FlushFileBuffers(file)) return false;
                            placed = Rename(file, name);
                            return placed;
                        }
                        finally
                        {
                            if (!placed) Remove(file, Normal);
                        }
                    }
                }
            }
            catch (Exception)
            {
                return false;
            }
        }

        /// <summary>
        /// The thing at `path` deleted, if it's of the kind meant: opened
        /// from the folder it's in, looked at, emptied if it's to be, and
        /// deleted, all by the one handle.
        /// </summary>
        /// <param name="path">the file or folder</param>
        /// <param name="folder">whether a folder's meant (a file otherwise)</param>
        /// <param name="whole">whether a folder goes with what's in it</param>
        /// <returns>what became of it</returns>
        Outcome Delete(string path, bool folder, bool whole)
        {
            try
            {
                string name;
                Outcome why;
                using (var within = Above(path, out name, out why))
                {
                    if (within == null) return why;
                    int status;
                    using (var entry = ToDelete(within, name, whole, out status))
                    {
                        if (entry == null) return NotThere(status) ? Outcome.Gone : Outcome.Left;
                        uint attributes;
                        if (!Look(entry, out attributes)) return Outcome.Left;
                        if (((attributes & IsFolder) != 0) != folder) return Outcome.Gone;
                        if (whole && Real(attributes) && !Empty(entry, 0)) return Outcome.Left;
                        return Remove(entry, attributes) ? Outcome.Gone : Outcome.Left;
                    }
                }
            }
            catch (Exception)
            {
                return Outcome.Left;
            }
        }

        /// <summary>
        /// What's in an open folder deleted: each thing opened from the
        /// folder by its name, as itself, and gone into only if what was
        /// opened is a folder and no link.
        /// </summary>
        /// <param name="folder">the folder, open to be listed</param>
        /// <param name="depth">how many folders deep this is</param>
        /// <returns>true if nothing's left in it</returns>
        bool Empty(SafeFileHandle folder, int depth)
        {
            if (depth >= Deepest) return false;
            List<KeyValuePair<string, bool>> within;
            if (!Listed(folder, out within)) return false;
            bool all = true;
            foreach (var one in within)
            {
                int status;
                using (var entry = ToDelete(folder, one.Key, one.Value, out status))
                {
                    if (entry == null)
                    {
                        if (!NotThere(status)) all = false;
                        continue;
                    }
                    uint attributes;
                    // (A folder now where the list had a file: left for the next try, which lists it as one.)
                    if (!Look(entry, out attributes) || (Real(attributes) && !(one.Value && Empty(entry, depth + 1))) || !Remove(entry, attributes)) all = false;
                }
            }
            return all;
        }

        /// <summary>
        /// The folder a path's last name is in, opened, and that name.
        /// </summary>
        /// <param name="path">a file's or a folder's path</param>
        /// <param name="name">its last name</param>
        /// <param name="why">if it isn't opened: Gone (it isn't there), Link, or Left</param>
        /// <returns>the folder; null if it isn't opened</returns>
        SafeFileHandle Above(string path, out string name, out Outcome why)
        {
            why = Outcome.Left;
            string full = System.IO.Path.GetFullPath(path).TrimEnd('\\');
            string above = System.IO.Path.GetDirectoryName(full);
            name = System.IO.Path.GetFileName(full) ?? "";
            // (A drive itself: never.)
            if (above == null || name.Length == 0) return null;
            return Folder(above, out why);
        }

        /// <summary>
        /// A folder opened. With an administrator's rights: its drive, then
        /// each name on the way from the folder before it, as itself, none
        /// of them a link. Without: by its path.
        /// </summary>
        /// <param name="path">the folder's full path</param>
        /// <param name="why">if it isn't opened: Gone (it isn't there), Link (one's on the way), or Left</param>
        /// <returns>the folder; null if it isn't opened</returns>
        internal SafeFileHandle Folder(string path, out Outcome why)
        {
            why = Outcome.Left;
            string root = System.IO.Path.GetPathRoot(path);
            if (string.IsNullOrEmpty(root) || !path.StartsWith(root, StringComparison.OrdinalIgnoreCase)) return null;
            string first = !strict ? path : root.EndsWith("\\", StringComparison.Ordinal) ? root : root + "\\";
            var at = CreateFile(first, ReadAttributes | Synchronize, ShareAll, IntPtr.Zero, 3, 0x02000000, IntPtr.Zero);
            if (at.IsInvalid)
            {
                int error = Marshal.GetLastWin32Error();
                at.Dispose();
                if (error == 2 || error == 3) why = Outcome.Gone;
                return null;
            }
            uint attributes;
            if (strict)
            {
                foreach (string name in path.Substring(root.Length).Split(new[] { '\\' }, StringSplitOptions.RemoveEmptyEntries))
                {
                    int status;
                    var next = In(at, name, ReadAttributes, FolderOnly, OpenIt, false, out status);
                    at.Dispose();
                    if (next == null)
                    {
                        // (A file on the way, where a folder would be: nothing is past it.)
                        if (NotThere(status) || status == NotAFolder) why = Outcome.Gone;
                        else if (status == LinkMet) why = Outcome.Link;
                        return null;
                    }
                    at = next;
                    if (!Look(at, out attributes) || (attributes & IsLink) != 0)
                    {
                        if ((attributes & IsLink) != 0) why = Outcome.Link;
                        at.Dispose();
                        return null;
                    }
                }
            }
            if (!Look(at, out attributes) || (attributes & IsFolder) == 0)
            {
                // (A file where the folder would be: nothing's in it.)
                if (attributes != 0) why = Outcome.Gone;
                at.Dispose();
                return null;
            }
            return at;
        }

        /// <summary>
        /// Something in an open folder opened to be deleted (and, a folder,
        /// to be listed).
        /// </summary>
        /// <param name="folder">the folder it's in</param>
        /// <param name="name">its name there</param>
        /// <param name="listed">whether it's a folder that's to be listed</param>
        /// <param name="status">Windows' answer, if it isn't opened</param>
        /// <returns>it, open; null if it can't be</returns>
        internal static SafeFileHandle ToDelete(SafeFileHandle folder, string name, bool listed, out int status)
        {
            uint access = DeleteAccess | ReadAttributes | WriteAttributes | (listed ? ListFolder : 0);
            var entry = In(folder, name, access, 0, OpenIt, false, out status);
            // (Its attributes not ours to set: only a read-only one, deleted the older way, needs them set.)
            if (entry == null && status == AccessDenied) entry = In(folder, name, access & ~WriteAttributes, 0, OpenIt, false, out status);
            return entry;
        }

        /// <summary>
        /// Something in an open folder opened, or made, by its one name from
        /// the folder's handle: as itself, and (Windows 10's 1607 and later)
        /// refused by Windows if a link would be followed to it; `follow`
        /// has a link at that name followed instead, as a path would.
        /// </summary>
        /// <param name="folder">the folder it's in</param>
        /// <param name="name">its name there: one name, no path</param>
        /// <param name="access">what it's opened to do</param>
        /// <param name="options">FolderOnly or FileOnly, if only one will do</param>
        /// <param name="disposition">OpenIt, or CreateIt (it mustn't be there)</param>
        /// <param name="follow">whether a link of that name is followed</param>
        /// <param name="status">Windows' answer (0: opened)</param>
        /// <returns>it, open; null if it can't be</returns>
        internal static SafeFileHandle In(SafeFileHandle folder, string name, uint access, uint options, uint disposition, bool follow, out int status)
        {
            status = InvalidParameter;
            if (name.Length == 0 || name.Length > 255 || name.IndexOfAny(NotInAName) >= 0) return null;
            IntPtr letters = Marshal.StringToHGlobalUni(name);
            IntPtr text = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(UnicodeString)));
            bool held = false;
            try
            {
                folder.DangerousAddRef(ref held);
                var unicode = new UnicodeString { Length = (ushort)(name.Length * 2), Most = (ushort)(name.Length * 2), Letters = letters };
                Marshal.StructureToPtr(unicode, text, false);
                var named = new ObjectAttributes();
                named.Length = Marshal.SizeOf(typeof(ObjectAttributes));
                named.Folder = folder.DangerousGetHandle();
                named.Name = text;
                named.Attributes = follow ? AnyCase : AnyCase | NoLinks;
                options |= Synchronous;
                if (!follow) options |= AsItself;
                IntPtr handle;
                IoStatus io;
                status = NtCreateFile(out handle, access | Synchronize, ref named, out io, IntPtr.Zero, Normal, ShareAll, disposition, options, IntPtr.Zero, 0);
                if (status == InvalidParameter && !follow)
                {
                    // (A Windows that hasn't the refusal: one name from an
                    // open folder, opened as itself, follows nothing anyway.)
                    named.Attributes = AnyCase;
                    status = NtCreateFile(out handle, access | Synchronize, ref named, out io, IntPtr.Zero, Normal, ShareAll, disposition, options, IntPtr.Zero, 0);
                }
                return status == 0 ? new SafeFileHandle(handle, true) : null;
            }
            finally
            {
                if (held) folder.DangerousRelease();
                Marshal.FreeHGlobal(text);
                Marshal.FreeHGlobal(letters);
            }
        }

        /// <summary>Whether Windows' answer says there's nothing of that name.</summary>
        /// <param name="status">Windows' answer to an opening</param>
        /// <returns>true if it does</returns>
        static bool NotThere(int status)
        {
            return status == NotFound || status == PathNotFound;
        }

        /// <summary>Whether attributes are a folder's, and no link's.</summary>
        /// <param name="attributes">a file's or folder's attributes</param>
        /// <returns>true for a folder that's no link</returns>
        static bool Real(uint attributes)
        {
            return (attributes & IsFolder) != 0 && (attributes & IsLink) == 0;
        }

        /// <summary>The attributes of what's open (a link's own, opened as itself).</summary>
        /// <param name="handle">what's open</param>
        /// <param name="attributes">its attributes; 0 if they can't be had</param>
        /// <returns>true if they were had</returns>
        static bool Look(SafeFileHandle handle, out uint attributes)
        {
            Basic basic;
            bool had = GetFileInformationByHandleEx(handle, BasicInfo, out basic, Marshal.SizeOf(typeof(Basic)));
            attributes = had ? basic.Attributes : 0;
            return had;
        }

        /// <summary>The attributes of what's open set (its times as they are).</summary>
        /// <param name="handle">what's open</param>
        /// <param name="attributes">its attributes to be</param>
        /// <returns>true if they're set</returns>
        static bool Mark(SafeFileHandle handle, uint attributes)
        {
            var basic = new Basic();
            basic.Attributes = attributes & Settable;
            if (basic.Attributes == 0) basic.Attributes = Normal;
            return SetFileInformationByHandle(handle, BasicInfo, ref basic, Marshal.SizeOf(typeof(Basic)));
        }

        /// <summary>
        /// The names in an open folder, and of each whether the list has it
        /// as a folder that's no link.
        /// </summary>
        /// <param name="folder">the folder, open to be listed</param>
        /// <param name="found">its names</param>
        /// <returns>true if all of it was listed</returns>
        internal static bool Listed(SafeFileHandle folder, out List<KeyValuePair<string, bool>> found)
        {
            found = new List<KeyValuePair<string, bool>>();
            IntPtr buffer = Marshal.AllocHGlobal(Batch);
            try
            {
                int kind = FolderListingAnew;
                while (GetFileInformationByHandleEx(folder, kind, buffer, Batch))
                {
                    kind = FolderListing;
                    // (Each entry: where the next starts, 0 for the last;
                    // its attributes at 56, its name's bytes at 60, its
                    // name from 104.)
                    for (int at = 0; ;)
                    {
                        if (at < 0 || at + 104 > Batch) return false;
                        int next = Marshal.ReadInt32(buffer, at);
                        uint attributes = (uint)Marshal.ReadInt32(buffer, at + 56);
                        int length = Marshal.ReadInt32(buffer, at + 60);
                        if (length < 0 || at + 104 + length > Batch) return false;
                        string name = Marshal.PtrToStringUni(IntPtr.Add(buffer, at + 104), length / 2);
                        if (name != "." && name != "..") found.Add(new KeyValuePair<string, bool>(name, Real(attributes)));
                        if (next == 0) break;
                        at += next;
                    }
                }
                return Marshal.GetLastWin32Error() == 18;
            }
            finally
            {
                Marshal.FreeHGlobal(buffer);
            }
        }

        /// <summary>
        /// What's open deleted, by its handle: at once, read-only or not,
        /// its attributes untouched; or, where Windows or the drive hasn't
        /// that, the older way, a read-only one's attribute off for the
        /// moment it takes (and back on: for another name of the same file,
        /// or if it's still there).
        /// </summary>
        /// <param name="entry">what's open, to be deleted</param>
        /// <param name="attributes">its attributes</param>
        /// <returns>true if it's deleted (a folder: only an empty one is)</returns>
        bool Remove(SafeFileHandle entry, uint attributes)
        {
            if (!plain)
            {
                // (Deleted, as POSIX has it, whatever its read-only attribute.)
                int how = 0x1 | 0x2 | 0x10;
                if (SetFileInformationByHandle(entry, DispositionInfoEx, ref how, 4)) return true;
            }
            bool readOnly = (attributes & ReadOnly) != 0;
            if (readOnly && !Mark(entry, attributes & ~ReadOnly)) return false;
            int delete = 1;
            bool gone = SetFileInformationByHandle(entry, DispositionInfo, ref delete, 4);
            if (readOnly) Mark(entry, attributes);
            return gone;
        }

        /// <summary>
        /// An open file given another name in the folder it's in, in place
        /// of whatever has that name there. (Asked of Windows' own call: the
        /// one programs ordinarily use takes a lone name to be one in the
        /// folder the program was started from.)
        /// </summary>
        /// <param name="file">the file, open</param>
        /// <param name="name">its new name: one name, no path</param>
        /// <returns>true if it has it</returns>
        static bool Rename(SafeFileHandle file, string name)
        {
            if (name.Length == 0 || name.IndexOfAny(NotInAName) >= 0) return false;
            // (Whether to replace, the folder it moves to (none: its own), the name's length in bytes, the name.)
            byte[] letters = Encoding.Unicode.GetBytes(name);
            int nameAt = IntPtr.Size * 2 + 4;
            int size = nameAt + letters.Length + 2;
            IntPtr info = Marshal.AllocHGlobal(size);
            try
            {
                for (int i = 0; i < size; i++) Marshal.WriteByte(info, i, 0);
                Marshal.WriteByte(info, 0, 1);
                Marshal.WriteInt32(info, IntPtr.Size * 2, letters.Length);
                Marshal.Copy(letters, 0, IntPtr.Add(info, nameAt), letters.Length);
                IoStatus io;
                return NtSetInformationFile(file, out io, info, size, RenameInformation) == 0;
            }
            finally
            {
                Marshal.FreeHGlobal(info);
            }
        }

        /// <summary>A name, as Windows' own calls take one.</summary>
        [StructLayout(LayoutKind.Sequential)]
        struct UnicodeString
        {
            public ushort Length; // in bytes
            public ushort Most;
            public IntPtr Letters;
        }

        /// <summary>What's to be opened: a name, in an open folder.</summary>
        [StructLayout(LayoutKind.Sequential)]
        struct ObjectAttributes
        {
            public int Length;
            public IntPtr Folder;
            public IntPtr Name;
            public uint Attributes;
            public IntPtr Security;
            public IntPtr Quality;
        }

        /// <summary>How an opening went, as Windows says it.</summary>
        [StructLayout(LayoutKind.Sequential)]
        struct IoStatus
        {
            public IntPtr Status;
            public IntPtr Information;
        }

        /// <summary>A file's times and attributes (a time of 0, set: left as it is).</summary>
        [StructLayout(LayoutKind.Sequential)]
        struct Basic
        {
            public long Created;
            public long Read;
            public long Written;
            public long Changed;
            public uint Attributes;
        }

        /// <summary>Opens or makes a file or folder, by a name from an open folder.</summary>
        [DllImport("ntdll.dll")]
        static extern int NtCreateFile(out IntPtr handle, uint access, ref ObjectAttributes named, out IoStatus status, IntPtr size, uint attributes, uint share, uint disposition, uint options, IntPtr extended, uint extendedLength);

        /// <summary>Opens a file or folder by its path.</summary>
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        static extern SafeFileHandle CreateFile(string path, uint access, uint share, IntPtr security, uint disposition, uint flags, IntPtr template);

        /// <summary>Reads an open file's times and attributes.</summary>
        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool GetFileInformationByHandleEx(SafeFileHandle file, int kind, out Basic info, int size);

        /// <summary>Lists some more of an open folder.</summary>
        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool GetFileInformationByHandleEx(SafeFileHandle file, int kind, IntPtr info, int size);

        /// <summary>Sets an open file's attributes.</summary>
        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool SetFileInformationByHandle(SafeFileHandle file, int kind, ref Basic info, int size);

        /// <summary>Has an open file or folder deleted.</summary>
        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool SetFileInformationByHandle(SafeFileHandle file, int kind, ref int info, int size);

        /// <summary>Renames an open file, within its folder.</summary>
        [DllImport("ntdll.dll")]
        static extern int NtSetInformationFile(SafeFileHandle file, out IoStatus status, IntPtr info, int size, int kind);

        /// <summary>Reads from an open file, from where the last reading ended.</summary>
        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool ReadFile(SafeFileHandle file, byte[] into, int most, out int read, IntPtr overlapped);

        /// <summary>Writes to an open file, from where the last writing ended.</summary>
        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool WriteFile(SafeFileHandle file, byte[] from, int count, out int written, IntPtr overlapped);

        /// <summary>Has what was written to an open file put on the disk.</summary>
        [DllImport("kernel32.dll", SetLastError = true)]
        static extern bool FlushFileBuffers(SafeFileHandle file);
    }

    /// <summary>
    /// An .ini file as Firefox writes them (profiles.ini, installs.ini),
    /// changed a section at a time and written back as it was otherwise:
    /// its lines, their order, blank lines and line endings.
    /// </summary>
    sealed class Ini
    {
        /// <summary>
        /// One section: its header's line, and the lines under it, as written.
        /// </summary>
        sealed class Section
        {
            public string Name;   // null: the lines before the first section
            public string Header; // its [Name] line, as written
            public readonly List<string> Lines = new List<string>();
        }

        /// <summary>A line of a section, key=value, taken apart.</summary>
        public struct Line
        {
            public string Key;
            public string Value;
        }

        readonly List<Section> sections = new List<Section>();
        string newline = "\r\n";
        bool finalNewline = true;

        /// <summary>The .ini file at `path`, read.</summary>
        /// <param name="path">the file's path</param>
        /// <returns>the file, taken apart; null if there's no such file</returns>
        public static Ini Read(string path)
        {
            return File.Exists(path) ? Parse(File.ReadAllText(path)) : null;
        }

        /// <summary>
        /// An .ini file's text taken apart into its sections, its line
        /// endings and whether it ends with one noted, to be written back so.
        /// </summary>
        /// <param name="text">the file's text</param>
        /// <returns>the file, taken apart</returns>
        public static Ini Parse(string text)
        {
            var ini = new Ini();
            ini.newline = text.Contains("\r\n") ? "\r\n" : "\n";
            var lines = text.Replace("\r\n", "\n").Split('\n').ToList();
            if (lines.Count > 0 && lines[lines.Count - 1] == "") lines.RemoveAt(lines.Count - 1);
            else ini.finalNewline = text.Length == 0;
            var current = new Section();
            ini.sections.Add(current);
            foreach (string line in lines)
            {
                string trimmed = line.Trim();
                if (trimmed.StartsWith("[", StringComparison.Ordinal) && trimmed.EndsWith("]", StringComparison.Ordinal))
                {
                    current = new Section { Name = trimmed.Substring(1, trimmed.Length - 2), Header = line };
                    ini.sections.Add(current);
                    continue;
                }
                current.Lines.Add(line);
            }
            return ini;
        }

        /// <summary>The sections' names, in the file's order.</summary>
        public IEnumerable<string> Names
        {
            get { return sections.Where(s => s.Name != null).Select(s => s.Name).ToList(); }
        }

        /// <summary>The first section named `name`, whatever its letters' case.</summary>
        /// <param name="name">the section's name, without its brackets</param>
        /// <returns>the section; null if there's none of that name</returns>
        Section Find(string name)
        {
            return sections.FirstOrDefault(s => s.Name != null && string.Equals(s.Name, name, StringComparison.OrdinalIgnoreCase));
        }

        /// <summary>A line taken apart at its first "=", into its key and its value.</summary>
        /// <param name="line">the line, as written</param>
        /// <param name="parsed">its key and value, the spaces around each gone</param>
        /// <returns>true for a key=value line; false for a comment, or any other</returns>
        static bool Split(string line, out Line parsed)
        {
            parsed = new Line();
            int at = line.IndexOf('=');
            if (at <= 0 || line.TrimStart().StartsWith(";", StringComparison.Ordinal) || line.TrimStart().StartsWith("#", StringComparison.Ordinal)) return false;
            parsed.Key = line.Substring(0, at).Trim();
            parsed.Value = line.Substring(at + 1).Trim();
            return true;
        }

        /// <summary>A section's key=value lines, in the file's order.</summary>
        /// <param name="section">the section's name</param>
        /// <returns>the lines; none if there's no such section</returns>
        public List<Line> Lines(string section)
        {
            var found = new List<Line>();
            var s = Find(section);
            if (s == null) return found;
            foreach (string line in s.Lines)
            {
                Line parsed;
                if (Split(line, out parsed)) found.Add(parsed);
            }
            return found;
        }

        /// <summary>
        /// The value of `key` in `section`: the first, if it's there more than
        /// once.
        /// </summary>
        /// <param name="section">the section's name</param>
        /// <param name="key">the key, in the same letters' case as written</param>
        /// <returns>the value; null if there's no such section or key</returns>
        public string Get(string section, string key)
        {
            foreach (var line in Lines(section))
            {
                if (line.Key == key) return line.Value;
            }
            return null;
        }

        /// <summary>A section taken out, with its header and its lines.</summary>
        /// <param name="section">the section's name</param>
        /// <returns>true if it was there; false if there was none to take out</returns>
        public bool Remove(string section)
        {
            var s = Find(section);
            if (s == null) return false;
            sections.Remove(s);
            return true;
        }

        /// <summary>
        /// A section given another name, its header's line otherwise as
        /// written. Nothing's done if there's no such section.
        /// </summary>
        /// <param name="from">the section's name now</param>
        /// <param name="to">its new name</param>
        public void Rename(string from, string to)
        {
            var s = Find(from);
            if (s == null) return;
            s.Header = s.Header.Replace("[" + s.Name + "]", "[" + to + "]");
            s.Name = to;
        }

        /// <summary>The key=value lines of `section` that `match` picks, taken out.</summary>
        /// <param name="section">the section's name</param>
        /// <param name="match">whether a line's to go</param>
        public void RemoveLines(string section, Func<Line, bool> match)
        {
            var s = Find(section);
            if (s == null) return;
            s.Lines.RemoveAll(line =>
            {
                Line parsed;
                return Split(line, out parsed) && match(parsed);
            });
        }

        /// <summary>
        /// The file's text, to write back: as it was read, but for what's been
        /// changed since.
        /// </summary>
        /// <returns>the text, with the line endings it was read with</returns>
        public override string ToString()
        {
            var all = new List<string>();
            foreach (var s in sections)
            {
                if (s.Header != null) all.Add(s.Header);
                all.AddRange(s.Lines);
            }
            string text = string.Join(newline, all);
            return finalNewline && all.Count > 0 ? text + newline : text;
        }
    }

    /// <summary>
    /// The vault's key in Windows Hello (the Passport key storage provider,
    /// as browser/content/modules/hello-worker.js makes it).
    /// </summary>
    static class Hello
    {
        const string Provider = "Microsoft Passport Key Storage Provider";
        static readonly int[] NoKey = { unchecked((int)0x80090016), unchecked((int)0x8009000D) }; // NTE_BAD_KEYSET, NTE_NO_KEY

        /// <summary>Opens a key storage provider, by its name.</summary>
        [DllImport("ncrypt.dll", CharSet = CharSet.Unicode)]
        static extern int NCryptOpenStorageProvider(out IntPtr provider, string name, int flags);

        /// <summary>Opens a key a provider keeps, by its name.</summary>
        [DllImport("ncrypt.dll", CharSet = CharSet.Unicode)]
        static extern int NCryptOpenKey(IntPtr provider, out IntPtr key, string name, int legacySpec, int flags);

        /// <summary>Deletes a key from its provider, and frees its handle.</summary>
        [DllImport("ncrypt.dll")]
        static extern int NCryptDeleteKey(IntPtr key, int flags);

        /// <summary>Frees a provider's or a key's handle.</summary>
        [DllImport("ncrypt.dll")]
        static extern int NCryptFreeObject(IntPtr handle);

        /// <summary>Whether Windows Hello has a key named `name`.</summary>
        /// <param name="name">the key's name</param>
        /// <returns>true if it's there; false if not, or there's no Windows Hello here</returns>
        public static bool Exists(string name)
        {
            IntPtr provider;
            if (NCryptOpenStorageProvider(out provider, Provider, 0) != 0) return false;
            try
            {
                IntPtr key;
                if (NCryptOpenKey(provider, out key, name, 0, 0) != 0) return false;
                NCryptFreeObject(key);
                return true;
            }
            finally
            {
                NCryptFreeObject(provider);
            }
        }

        /// <summary>Deleted (or not there); whether it's gone.</summary>
        /// <param name="name">the key's name</param>
        /// <returns>true if it's gone, or was never there; false if it couldn't be</returns>
        public static bool Delete(string name)
        {
            IntPtr provider;
            if (NCryptOpenStorageProvider(out provider, Provider, 0) != 0) return true; // (no Windows Hello here: no key)
            try
            {
                IntPtr key;
                int status = NCryptOpenKey(provider, out key, name, 0, 0);
                if (status != 0) return NoKey.Contains(status);
                // (NCryptDeleteKey frees the key's handle itself.)
                return NCryptDeleteKey(key, 0) == 0;
            }
            finally
            {
                NCryptFreeObject(provider);
            }
        }
    }
}
