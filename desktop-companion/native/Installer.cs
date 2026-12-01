using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Win32;

namespace PrintHubInstaller
{
    internal static class Program
    {
        private const string APP_VERSION = "1.0.0";

        [STAThread]
        private static void Main()
        {
            Application.EnableVisualStyles();
            var confirm = MessageBox.Show(
                "Install Print Hub Floating Clipboard Companion (v" + APP_VERSION + ")?\n\n" +
                "• Installs to: %LOCALAPPDATA%\\PrintHubCompanion\n" +
                "• Creates Desktop & Start Menu shortcuts\n" +
                "• Requires an active Print Hub membership after sign-in",
                "Print Hub Companion Setup v" + APP_VERSION,
                MessageBoxButtons.OKCancel,
                MessageBoxIcon.Information
            );

            if (confirm != DialogResult.OK) return;

            try
            {
                string installDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "PrintHubCompanion"
                );
                Directory.CreateDirectory(installDir);
                string exePath = Path.Combine(installDir, "PrintHubCompanion.exe");

                using (var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("PrintHubCompanion.exe"))
                {
                    if (stream == null) throw new Exception("Embedded application payload missing.");
                    using (var fs = File.Create(exePath))
                    {
                        stream.CopyTo(fs);
                    }
                }

                // Create Desktop & Start Menu shortcuts via WScript.Shell
                CreateShortcut(
                    Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "Print Hub Clipboard.lnk"),
                    exePath
                );
                string startMenuDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.Programs),
                    "Print Hub"
                );
                Directory.CreateDirectory(startMenuDir);
                CreateShortcut(Path.Combine(startMenuDir, "Print Hub Clipboard.lnk"), exePath);

                // Register Uninstall entry (Current User, no Admin UAC required)
                using (var key = Registry.CurrentUser.CreateSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\PrintHubCompanion"))
                {
                    key.SetValue("DisplayName", "Print Hub Floating Clipboard Companion");
                    key.SetValue("DisplayVersion", APP_VERSION);
                    key.SetValue("Publisher", "Print Hub / Shop OS");
                    key.SetValue("InstallLocation", installDir);
                    key.SetValue("UninstallString", "cmd.exe /c rmdir /s /q \"" + installDir + "\"");
                }

                Process.Start(exePath);
                MessageBox.Show(
                    "Print Hub Companion v" + APP_VERSION + " installed and launched!\n\nPress Ctrl+Shift+V anytime to toggle the floating panel.",
                    "Installation Complete",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Information
                );
            }
            catch (Exception ex)
            {
                MessageBox.Show("Installation failed: " + ex.Message, "Setup Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private static void CreateShortcut(string shortcutPath, string targetPath)
        {
            Type shellType = Type.GetTypeFromProgID("WScript.Shell");
            if (shellType == null) return;
            dynamic shell = Activator.CreateInstance(shellType);
            var shortcut = shell.CreateShortcut(shortcutPath);
            shortcut.TargetPath = targetPath;
            shortcut.WorkingDirectory = Path.GetDirectoryName(targetPath);
            shortcut.Description = "Print Hub Floating Clipboard Manager";
            shortcut.Save();
        }
    }
}
