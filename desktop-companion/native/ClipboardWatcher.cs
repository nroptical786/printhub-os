using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using System.Windows.Forms;

namespace PrintHubClipboardWatcher
{
    internal class MessageWindow : NativeWindow
    {
        private const int WM_CLIPBOARDUPDATE = 0x031D;
        private static readonly IntPtr HWND_MESSAGE = new IntPtr(-3);

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool AddClipboardFormatListener(IntPtr hwnd);

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        private static extern bool RemoveClipboardFormatListener(IntPtr hwnd);

        [DllImport("user32.dll")]
        private static extern IntPtr GetForegroundWindow();

        [DllImport("user32.dll", SetLastError = true)]
        private static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

        [DllImport("user32.dll")]
        private static extern uint GetClipboardSequenceNumber();

        private uint lastSeq = 0;

        public MessageWindow()
        {
            CreateParams cp = new CreateParams();
            cp.Parent = HWND_MESSAGE;
            this.CreateHandle(cp);
            AddClipboardFormatListener(this.Handle);
            lastSeq = GetClipboardSequenceNumber();
            Console.WriteLine("{\"event\":\"watcher_ready\",\"seq\":" + lastSeq + "}");
            Console.Out.Flush();
        }

        public void Cleanup()
        {
            if (this.Handle != IntPtr.Zero)
            {
                RemoveClipboardFormatListener(this.Handle);
                this.DestroyHandle();
            }
        }

        protected override void WndProc(ref Message m)
        {
            if (m.Msg == WM_CLIPBOARDUPDATE)
            {
                uint seq = GetClipboardSequenceNumber();
                if (seq != lastSeq)
                {
                    lastSeq = seq;
                    string procName = "Windows";
                    string windowTitle = "";
                    try
                    {
                        IntPtr fg = GetForegroundWindow();
                        if (fg != IntPtr.Zero)
                        {
                            uint pid;
                            GetWindowThreadProcessId(fg, out pid);
                            if (pid > 0)
                            {
                                Process p = Process.GetProcessById((int)pid);
                                procName = p.ProcessName;
                            }
                            StringBuilder sb = new StringBuilder(256);
                            if (GetWindowText(fg, sb, 256) > 0)
                            {
                                windowTitle = sb.ToString();
                            }
                        }
                    }
                    catch { }

                    string safeProc = EscapeJson(procName);
                    string safeTitle = EscapeJson(windowTitle);
                    string filesJson = "[]";
                    try
                    {
                        if (Clipboard.ContainsFileDropList())
                        {
                            var files = Clipboard.GetFileDropList();
                            if (files != null && files.Count > 0)
                            {
                                StringBuilder fb = new StringBuilder("[");
                                int count = Math.Min(files.Count, 20);
                                for (int i = 0; i < count; i++)
                                {
                                    if (i > 0) fb.Append(",");
                                    fb.Append("\"").Append(EscapeJson(files[i])).Append("\"");
                                }
                                fb.Append("]");
                                filesJson = fb.ToString();
                            }
                        }
                    }
                    catch { }
                    Console.WriteLine("{\"event\":\"clipboard_update\",\"seq\":" + seq + ",\"processName\":\"" + safeProc + "\",\"windowTitle\":\"" + safeTitle + "\",\"fileDrops\":" + filesJson + "}");
                    Console.Out.Flush();
                }
            }
            base.WndProc(ref m);
        }

        private static string EscapeJson(string s)
        {
            if (string.IsNullOrEmpty(s)) return "";
            return s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\r", " ").Replace("\n", " ");
        }
    }

    internal static class Program
    {
        [STAThread]
        private static void Main()
        {
            MessageWindow mw = new MessageWindow();
            Application.ApplicationExit += (s, e) => mw.Cleanup();
            Application.Run();
        }
    }
}
