using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Net;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Win32;

namespace PrintHubCompanion
{
    public class ClipboardItem
    {
        public string id { get; set; }
        public string type { get; set; } // "text" | "image" | "file"
        public string content { get; set; }
        public string preview { get; set; }
        public string imagePath { get; set; }
        public string thumbnailPath { get; set; }
        public string filePath { get; set; }
        public string fileName { get; set; }
        public string fileExt { get; set; }
        public int width { get; set; }
        public int height { get; set; }
        public long byteSize { get; set; }
        public string contentHash { get; set; }
        public string sourceApp { get; set; }
        public bool isPinned { get; set; }
        public string pinnedAt { get; set; }
        public string createdAt { get; set; }
    }

    public class LocalStoreData
    {
        public string deviceId { get; set; }
        public string serverUrl { get; set; }
        public bool consentGranted { get; set; }
        public bool monitoringEnabled { get; set; }
        public bool isExpanded { get; set; }
        public bool alwaysOnTop { get; set; }
        public bool autoCollapse { get; set; }
        public bool rememberPosition { get; set; }
        public bool reducedMotion { get; set; }
        public string themeMode { get; set; } // "system" | "dark" | "light"
        public string dockEdge { get; set; } // "left" | "right" | "top" | "bottom"
        public string lastSection { get; set; } // "copy" | "images" | "files" | "pinned" | "settings"
        public int windowX { get; set; }
        public int windowY { get; set; }
        public List<ClipboardItem> items { get; set; }
    }

    public class LicenseVault
    {
        public string accessToken { get; set; }
        public string refreshToken { get; set; }
        public string userEmail { get; set; }
        public string userName { get; set; }
        public string planTier { get; set; }
        public string membershipStatus { get; set; }
        public string lastVerifiedAt { get; set; }
        public int activeDevices { get; set; }
        public int maxDevices { get; set; }
        public bool unlocked { get; set; }
        public string reason { get; set; }
    }

    internal static class NativeMethods
    {
        public const int WM_CLIPBOARDUPDATE = 0x031D;
        public const int WM_HOTKEY = 0x0312;
        public const int MOD_CONTROL = 0x0002;
        public const int MOD_SHIFT = 0x0004;
        public const int HOTKEY_ID = 9001;
        public const int WS_EX_TOOLWINDOW = 0x00000080;
        public const int WS_EX_NOACTIVATE = 0x08000000;
        public const int WS_EX_TRANSPARENT = 0x00000020;

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        public static extern bool AddClipboardFormatListener(IntPtr hwnd);

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        public static extern bool RemoveClipboardFormatListener(IntPtr hwnd);

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        public static extern bool RegisterHotKey(IntPtr hWnd, int id, int fsModifiers, int vk);

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        public static extern bool UnregisterHotKey(IntPtr hWnd, int id);

        [DllImport("user32.dll")]
        public static extern IntPtr GetForegroundWindow();

        [DllImport("user32.dll", SetLastError = true)]
        public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

        [DllImport("user32.dll")]
        public static extern uint GetClipboardSequenceNumber();

        [DllImport("gdi32.dll", EntryPoint = "CreateRoundRectRgn")]
        public static extern IntPtr CreateRoundRectRgn(int nLeftRect, int nTopRect, int nRightRect, int nBottomRect, int nWidthEllipse, int nHeightEllipse);
    }

    internal static class DrawHelpers
    {
        public static GraphicsPath RoundedRect(RectangleF r, float radius)
        {
            var gp = new GraphicsPath();
            float d = radius * 2f;
            if (d <= 0.5f) { gp.AddRectangle(r); return gp; }
            if (d > r.Width) d = r.Width;
            if (d > r.Height) d = r.Height;
            gp.AddArc(r.X, r.Y, d, d, 180, 90);
            gp.AddArc(r.Right - d, r.Y, d, d, 270, 90);
            gp.AddArc(r.Right - d, r.Bottom - d, d, d, 0, 90);
            gp.AddArc(r.X, r.Bottom - d, d, d, 90, 90);
            gp.CloseFigure();
            return gp;
        }

        public static void DrawBrandGlyph(Graphics g, float x, float y, float size)
        {
            float s = size / 24f;
            using (var pen = new Pen(Color.FromArgb(225, 255, 255, 255), Math.Max(1.1f, 1.8f * s)))
            using (var gp = RoundedRect(new RectangleF(x + 4f * s, y + 2.5f * s, 12f * s, 19f * s), 3f * s))
            {
                g.DrawPath(pen, gp);
            }
            using (var b = new SolidBrush(Color.FromArgb(76, 125, 255)))
            using (var gp = RoundedRect(new RectangleF(x + 6.8f * s, y + 6.5f * s, 6.4f * s, 4f * s), 1f * s))
            {
                g.FillPath(b, gp);
            }
            using (var pen2 = new Pen(Color.FromArgb(200, 255, 255, 255), Math.Max(1f, 1.5f * s)))
            {
                pen2.StartCap = LineCap.Round;
                pen2.EndCap = LineCap.Round;
                g.DrawLine(pen2, x + 7f * s, y + 13.5f * s, x + 13f * s, y + 13.5f * s);
                g.DrawLine(pen2, x + 7f * s, y + 16.5f * s, x + 11f * s, y + 16.5f * s);
            }
            using (var dot = new SolidBrush(Color.FromArgb(76, 125, 255)))
            {
                g.FillEllipse(dot, x + 18.2f * s, y + 6f * s, 2.6f * s, 2.6f * s);
            }
        }
    }

    internal class DragPreviewForm : Form
    {
        private Image previewImg;
        private string previewText;

        public DragPreviewForm(Image img, string text)
        {
            previewImg = img;
            previewText = text;
            this.FormBorderStyle = FormBorderStyle.None;
            this.ShowInTaskbar = false;
            this.TopMost = true;
            this.StartPosition = FormStartPosition.Manual;
            this.BackColor = Color.FromArgb(20, 24, 32);
            this.Opacity = 0.88;
            this.Size = img != null ? new Size(88, 66) : new Size(124, 42);
            this.DoubleBuffered = true;
        }

        protected override CreateParams CreateParams
        {
            get
            {
                CreateParams cp = base.CreateParams;
                cp.ExStyle |= NativeMethods.WS_EX_TOOLWINDOW | NativeMethods.WS_EX_NOACTIVATE | NativeMethods.WS_EX_TRANSPARENT;
                return cp;
            }
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
            using (var gp = DrawHelpers.RoundedRect(new RectangleF(0, 0, Width - 1, Height - 1), 10))
            using (var bg = new SolidBrush(Color.FromArgb(20, 23, 30)))
            using (var border = new Pen(Color.FromArgb(76, 125, 255), 1.5f))
            {
                e.Graphics.FillPath(bg, gp);
                if (previewImg != null)
                {
                    e.Graphics.SetClip(gp);
                    e.Graphics.DrawImage(previewImg, new Rectangle(4, 4, Width - 8, Height - 8));
                    e.Graphics.ResetClip();
                }
                else if (!string.IsNullOrEmpty(previewText))
                {
                    using (var f = new Font("Segoe UI", 8f))
                    using (var tb = new SolidBrush(Color.White))
                    {
                        e.Graphics.DrawString(previewText, f, tb, new RectangleF(8, 6, Width - 16, Height - 12));
                    }
                }
                e.Graphics.DrawPath(border, gp);
            }
        }
    }

    internal class RubberScrollWheelControl : Control
    {
        public event Action<int> ScrollDelta;
        private bool dragging = false;
        private int lastY = 0;
        private float grooveOffset = 0f;
        private float velocity = 0f;
        private System.Windows.Forms.Timer inertiaTimer;

        public RubberScrollWheelControl()
        {
            this.DoubleBuffered = true;
            this.Cursor = Cursors.SizeNS;
            inertiaTimer = new System.Windows.Forms.Timer { Interval = 16 };
            inertiaTimer.Tick += OnInertiaTick;
        }

        private void OnInertiaTick(object sender, EventArgs e)
        {
            if (Math.Abs(velocity) < 0.4f)
            {
                velocity = 0f;
                inertiaTimer.Stop();
                return;
            }
            int step = (int)Math.Round(velocity);
            if (step != 0)
            {
                grooveOffset = (grooveOffset + step) % 6f;
                if (ScrollDelta != null) ScrollDelta(step);
                Invalidate();
            }
            velocity *= 0.84f;
        }

        public void NudgeVisual(int delta)
        {
            grooveOffset = (grooveOffset + delta * 0.35f) % 6f;
            Invalidate();
        }

        protected override void OnMouseDown(MouseEventArgs e)
        {
            base.OnMouseDown(e);
            if (e.Button == MouseButtons.Left)
            {
                dragging = true;
                lastY = e.Y;
                velocity = 0f;
                inertiaTimer.Stop();
                this.Capture = true;
                Invalidate();
            }
        }

        protected override void OnMouseMove(MouseEventArgs e)
        {
            base.OnMouseMove(e);
            if (dragging)
            {
                int dy = e.Y - lastY;
                lastY = e.Y;
                if (dy != 0)
                {
                    grooveOffset = (grooveOffset + dy) % 6f;
                    int scroll = dy * 2;
                    velocity = scroll * 0.65f;
                    if (ScrollDelta != null) ScrollDelta(scroll);
                    Invalidate();
                }
            }
        }

        protected override void OnMouseUp(MouseEventArgs e)
        {
            base.OnMouseUp(e);
            if (dragging)
            {
                dragging = false;
                this.Capture = false;
                if (Math.Abs(velocity) > 1.0f) inertiaTimer.Start();
                Invalidate();
            }
        }

        protected override void OnMouseWheel(MouseEventArgs e)
        {
            base.OnMouseWheel(e);
            int delta = -e.Delta / 4;
            grooveOffset = (grooveOffset + delta * 0.25f) % 6f;
            if (ScrollDelta != null) ScrollDelta(delta);
            Invalidate();
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            var g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.Clear(this.Parent != null ? this.Parent.BackColor : Color.FromArgb(20, 22, 27));

            RectangleF r = new RectangleF(2, 1, Width - 5, Height - 3);
            using (var gp = DrawHelpers.RoundedRect(r, 7f))
            using (var body = new LinearGradientBrush(r, Color.FromArgb(34, 37, 45), Color.FromArgb(14, 16, 20), LinearGradientMode.Horizontal))
            {
                g.FillPath(body, gp);
                g.SetClip(gp);

                // Tactile rubber horizontal ridges
                float startY = 4f + (grooveOffset < 0 ? grooveOffset + 6f : grooveOffset);
                for (float y = startY - 6f; y < Height - 4; y += 6f)
                {
                    using (var dark = new Pen(Color.FromArgb(8, 9, 12), 1.6f))
                    using (var light = new Pen(Color.FromArgb(58, 63, 76), 1f))
                    {
                        g.DrawLine(dark, r.Left + 3, y, r.Right - 3, y);
                        g.DrawLine(light, r.Left + 4, y + 1.5f, r.Right - 4, y + 1.5f);
                    }
                }
                g.ResetClip();

                using (var rim = new Pen(dragging ? Color.FromArgb(76, 125, 255) : Color.FromArgb(50, 55, 66), 1f))
                {
                    g.DrawPath(rim, gp);
                }
            }
        }
    }

    internal class SideIconButton : Control
    {
        public string IconKind { get; set; }
        public bool IsActive { get; set; }
        public string TooltipText { get; set; }
        private bool hovered = false;
        private bool pressed = false;

        public SideIconButton()
        {
            this.DoubleBuffered = true;
            this.Cursor = Cursors.Hand;
        }

        protected override void OnMouseEnter(EventArgs e) { hovered = true; Invalidate(); base.OnMouseEnter(e); }
        protected override void OnMouseLeave(EventArgs e) { hovered = false; pressed = false; Invalidate(); base.OnMouseLeave(e); }
        protected override void OnMouseDown(MouseEventArgs e) { pressed = true; Invalidate(); base.OnMouseDown(e); }
        protected override void OnMouseUp(MouseEventArgs e) { pressed = false; Invalidate(); base.OnMouseUp(e); }

        protected override void OnPaint(PaintEventArgs e)
        {
            var g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.Clear(this.Parent != null ? this.Parent.BackColor : Color.FromArgb(20, 22, 27));

            RectangleF r = new RectangleF(1, 1, Width - 3, Height - 3);
            if (IsActive || hovered || pressed)
            {
                Color fill = IsActive ? Color.FromArgb(34, 42, 62) : (pressed ? Color.FromArgb(38, 42, 52) : Color.FromArgb(28, 31, 39));
                using (var gp = DrawHelpers.RoundedRect(r, 6f))
                using (var br = new SolidBrush(fill))
                {
                    g.FillPath(br, gp);
                    if (IsActive)
                    {
                        using (var p = new Pen(Color.FromArgb(76, 125, 255), 1f)) g.DrawPath(p, gp);
                    }
                }
            }

            Color fg = IsActive ? Color.FromArgb(120, 165, 255) : (hovered ? Color.White : Color.FromArgb(165, 175, 192));
            float cx = Width / 2f;
            float cy = Height / 2f;
            using (var p = new Pen(fg, 1.5f) { StartCap = LineCap.Round, EndCap = LineCap.Round, LineJoin = LineJoin.Round })
            using (var fb = new SolidBrush(fg))
            {
                if (IconKind == "settings")
                {
                    g.DrawEllipse(p, cx - 3.5f, cy - 3.5f, 7f, 7f);
                    for (int i = 0; i < 6; i++)
                    {
                        double ang = i * Math.PI / 3.0;
                        float x1 = cx + (float)(Math.Cos(ang) * 4.5);
                        float y1 = cy + (float)(Math.Sin(ang) * 4.5);
                        float x2 = cx + (float)(Math.Cos(ang) * 6.0);
                        float y2 = cy + (float)(Math.Sin(ang) * 6.0);
                        g.DrawLine(p, x1, y1, x2, y2);
                    }
                }
                else if (IconKind == "copy")
                {
                    g.DrawRectangle(p, cx - 4.5f, cy - 5.5f, 9f, 11f);
                    g.DrawLine(p, cx - 2.3f, cy - 2f, cx + 2.3f, cy - 2f);
                    g.DrawLine(p, cx - 2.3f, cy + 0.8f, cx + 2.3f, cy + 0.8f);
                    g.DrawLine(p, cx - 2.3f, cy + 3.5f, cx + 0.8f, cy + 3.5f);
                }
                else if (IconKind == "images")
                {
                    g.DrawRectangle(p, cx - 5.5f, cy - 4.5f, 11f, 9f);
                    g.FillEllipse(fb, cx - 3.2f, cy - 2.5f, 2f, 2f);
                    g.DrawLines(p, new[] {
                        new PointF(cx - 4.5f, cy + 3.5f),
                        new PointF(cx - 1.2f, cy + 0.2f),
                        new PointF(cx + 1.2f, cy + 2.4f),
                        new PointF(cx + 3.2f, cy + 0.6f),
                        new PointF(cx + 4.8f, cy + 3.5f)
                    });
                }
                else if (IconKind == "files")
                {
                    g.DrawLines(p, new[] {
                        new PointF(cx - 5.5f, cy - 3.5f),
                        new PointF(cx - 1.5f, cy - 3.5f),
                        new PointF(cx, cy - 2f),
                        new PointF(cx + 5.5f, cy - 2f),
                        new PointF(cx + 5.5f, cy + 4.5f),
                        new PointF(cx - 5.5f, cy + 4.5f),
                        new PointF(cx - 5.5f, cy - 3.5f)
                    });
                }
                else if (IconKind == "pinned")
                {
                    g.DrawLine(p, cx - 3f, cy - 4.5f, cx + 3f, cy - 4.5f);
                    g.DrawLine(p, cx - 2f, cy - 4.5f, cx - 3.2f, cy + 0.5f);
                    g.DrawLine(p, cx + 2f, cy - 4.5f, cx + 3.2f, cy + 0.5f);
                    g.DrawLine(p, cx - 4.5f, cy + 0.5f, cx + 4.5f, cy + 0.5f);
                    g.DrawLine(p, cx, cy + 0.5f, cx, cy + 5.5f);
                }
                else if (IconKind == "add")
                {
                    g.DrawLine(p, cx - 4.5f, cy, cx + 4.5f, cy);
                    g.DrawLine(p, cx, cy - 4.5f, cx, cy + 4.5f);
                }
                else if (IconKind == "up")
                {
                    g.DrawLines(p, new[] { new PointF(cx - 3.5f, cy + 1.5f), new PointF(cx, cy - 2f), new PointF(cx + 3.5f, cy + 1.5f) });
                }
                else if (IconKind == "down")
                {
                    g.DrawLines(p, new[] { new PointF(cx - 3.5f, cy - 1.5f), new PointF(cx, cy + 2f), new PointF(cx + 3.5f, cy - 1.5f) });
                }
            }
        }
    }

    public class CompanionForm : Form
    {
        private const string APP_VERSION = "1.0.0";
        private const int MAX_TEXT_BYTES = 512 * 1024;
        private const int MAX_IMAGE_BYTES = 20 * 1024 * 1024;
        private const int MAX_UNPINNED_ITEMS = 500;
        private const int HEALTH_PORT = 47821;

        private static readonly HashSet<string> ExcludedProcesses = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "keepass", "keepassxc", "bitwarden", "1password", "lastpass", "dashlane", "roboform"
        };

        private static readonly Regex[] SensitiveRegexes = new[]
        {
            new Regex(@"-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----", RegexOptions.Compiled),
            new Regex(@"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b", RegexOptions.Compiled),
            new Regex(@"\bBearer\s+[A-Za-z0-9._-]{20,}\b", RegexOptions.Compiled | RegexOptions.IgnoreCase),
            new Regex(@"\b(?:sk_live|rk_live|ghp|gho|github_pat|AIza|AKIA|xoxb|xoxp)_[A-Za-z0-9_-]{12,}\b", RegexOptions.Compiled),
            new Regex(@"(?:password|passphrase|secret_key|api_key|private_key)\s*[:=]\s*\S{6,}", RegexOptions.Compiled | RegexOptions.IgnoreCase)
        };

        private readonly string baseDir;
        private readonly string dbFile;
        private readonly string vaultFile;
        private readonly string imagesDir;
        private readonly string thumbsDir;
        private readonly string filesDir;
        private readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = 32 * 1024 * 1024 };

        private LocalStoreData store;
        private LicenseVault vault;
        private uint lastSeq = 0;
        private string ignoreNextHash = null;
        private string lastCapturedHash = null;
        private string activeSection = "images"; // "copy" | "images" | "files" | "pinned" | "settings"
        private string activeSubView = ""; // "" | "preview" | "addtext" | "login" | "updates"
        private ClipboardItem previewItem = null;
        private string searchQuery = "";
        private bool isSystemDark = false;
        private int scrollOffset = 0;
        private int maxScrollOffset = 0;
        private string statusToast = "";
        private DateTime toastUntil = DateTime.MinValue;

        // Animation state
        private float animProgress = 0f; // 0 = collapsed, 1 = expanded
        private bool animTargetExpanded = false;
        private System.Windows.Forms.Timer animTimer;
        private System.Windows.Forms.Timer holdScrollTimer;
        private int holdScrollDir = 0;

        // Update state
        private string updateStatusText = "Ready to check for updates.";
        private string availableVersion = "";
        private string availableDownloadUrl = "";
        private string availableSha256 = "";
        private int downloadProgress = 0;
        private bool isDownloadingUpdate = false;
        private string downloadedInstallerPath = "";

        private NotifyIcon trayIcon;
        private HttpListener healthListener;
        private System.Windows.Forms.Timer licenseTimer;
        private ToolTip tip = new ToolTip();
        private DragPreviewForm activeDragPreview = null;

        // Device UI controls
        private Panel handlePanel;
        private Panel bodyPanel;
        private Panel screenPanel;
        private Panel screenHeaderPanel;
        private Label lblScreenTitle;
        private TextBox txtSearch;
        private Panel viewportPanel;
        private Panel scrollContentPanel;
        private Label lblTopArrow;
        private Label lblBottomArrow;
        private Panel rightStripPanel;
        private SideIconButton btnNavSettings, btnNavCopy, btnNavImages, btnNavFiles, btnNavPinned, btnNavAdd, btnWheelUp, btnWheelDown;
        private RubberScrollWheelControl rubberWheel;

        // Overlay subview controls inside recessed screen
        private Panel subViewPanel;
        private Label lblToast;

        // DPI scale helper
        private float DpiScale { get { return Math.Max(1.0f, this.DeviceDpi / 96f); } }
        private int S(int px) { return (int)Math.Round(px * DpiScale); }

        // Physical device logical dimensions
        private const int BODY_W = 166;
        private const int BODY_H = 336;
        private const int HANDLE_THICK = 22;
        private const int HANDLE_LEN = 54;
        private const int SCREEN_W = 114;
        private const int STRIP_W = 32;

        // Screen palette (outer shell is always matte black retro-handheld)
        private bool EffectiveDarkScreen
        {
            get
            {
                if (store != null && store.themeMode == "light") return false;
                if (store != null && store.themeMode == "dark") return true;
                return isSystemDark;
            }
        }

        private Color ShellBg { get { return Color.FromArgb(20, 22, 27); } }
        private Color ShellBorder { get { return Color.FromArgb(46, 51, 62); } }
        private Color ScreenBg { get { return EffectiveDarkScreen ? Color.FromArgb(9, 11, 15) : Color.FromArgb(241, 245, 249); } }
        private Color CardBg { get { return EffectiveDarkScreen ? Color.FromArgb(22, 26, 35) : Color.White; } }
        private Color CardBorder { get { return EffectiveDarkScreen ? Color.FromArgb(38, 44, 58) : Color.FromArgb(203, 213, 225); } }
        private Color ScreenText { get { return EffectiveDarkScreen ? Color.FromArgb(238, 242, 248) : Color.FromArgb(15, 23, 42); } }
        private Color ScreenMuted { get { return EffectiveDarkScreen ? Color.FromArgb(136, 148, 168) : Color.FromArgb(100, 116, 139); } }
        private Color AccentBlue { get { return Color.FromArgb(43, 78, 230); } }
        private Color AccentBlueLight { get { return Color.FromArgb(76, 125, 255); } }

        public CompanionForm()
        {
            baseDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "PrintHubCompanion");
            dbFile = Path.Combine(baseDir, "clipboard-db.json");
            vaultFile = Path.Combine(baseDir, "license.vault");
            imagesDir = Path.Combine(baseDir, "storage", "images");
            thumbsDir = Path.Combine(baseDir, "storage", "thumbnails");
            filesDir = Path.Combine(baseDir, "storage", "files");
            Directory.CreateDirectory(baseDir);
            Directory.CreateDirectory(imagesDir);
            Directory.CreateDirectory(thumbsDir);
            Directory.CreateDirectory(filesDir);

            LoadStore();
            LoadVault();
            DetectWindowsTheme();
            activeSection = string.IsNullOrEmpty(store.lastSection) ? "images" : store.lastSection;

            this.FormBorderStyle = FormBorderStyle.None;
            this.StartPosition = FormStartPosition.Manual;
            this.TopMost = store.alwaysOnTop;
            this.ShowInTaskbar = false;
            this.AllowDrop = true;
            this.DoubleBuffered = true;
            this.KeyPreview = true;
            this.BackColor = Color.Magenta;
            this.TransparencyKey = Color.Magenta;
            this.Text = "Print Hub Clipboard Companion";
            try { this.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            this.DragEnter += OnWidgetDragEnter;
            this.DragDrop += OnWidgetDragDrop;
            this.KeyDown += OnDeviceKeyDown;

            SystemEvents.UserPreferenceChanged += OnSystemThemeChanged;

            BuildDeviceUI();
            SetupTray();

            animTimer = new System.Windows.Forms.Timer { Interval = 16 };
            animTimer.Tick += OnAnimTick;

            holdScrollTimer = new System.Windows.Forms.Timer { Interval = 45 };
            holdScrollTimer.Tick += (s, e) => ScrollBy(holdScrollDir * 14);

            animTargetExpanded = store.isExpanded;
            animProgress = store.isExpanded ? 1f : 0f;
            LayoutWindowForProgress();
            RenderCurrentView();
            StartHealthServer();

            licenseTimer = new System.Windows.Forms.Timer { Interval = 15 * 60 * 1000 };
            licenseTimer.Tick += async (s, e) => await VerifyOrRefreshLicenseAsync();
            licenseTimer.Start();
        }

        private void DetectWindowsTheme()
        {
            try
            {
                using (var key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize"))
                {
                    if (key != null)
                    {
                        object val = key.GetValue("AppsUseLightTheme");
                        if (val != null)
                        {
                            isSystemDark = Convert.ToInt32(val) == 0;
                            return;
                        }
                    }
                }
            }
            catch { }
            isSystemDark = true;
        }

        private void OnSystemThemeChanged(object sender, UserPreferenceChangedEventArgs e)
        {
            if (e.Category == UserPreferenceCategory.General || e.Category == UserPreferenceCategory.Color)
            {
                bool prev = isSystemDark;
                DetectWindowsTheme();
                if (prev != isSystemDark && !this.IsDisposed && this.IsHandleCreated)
                {
                    this.BeginInvoke((Action)(() => RenderCurrentView()));
                }
            }
        }

        protected override void OnHandleCreated(EventArgs e)
        {
            base.OnHandleCreated(e);
            NativeMethods.AddClipboardFormatListener(this.Handle);
            NativeMethods.RegisterHotKey(this.Handle, NativeMethods.HOTKEY_ID, NativeMethods.MOD_CONTROL | NativeMethods.MOD_SHIFT, (int)Keys.V);
            lastSeq = NativeMethods.GetClipboardSequenceNumber();
        }

        protected override void OnShown(EventArgs e)
        {
            base.OnShown(e);
            if (!string.IsNullOrEmpty(vault.refreshToken))
            {
                var _t = VerifyOrRefreshLicenseAsync();
            }
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            SystemEvents.UserPreferenceChanged -= OnSystemThemeChanged;
            NativeMethods.RemoveClipboardFormatListener(this.Handle);
            NativeMethods.UnregisterHotKey(this.Handle, NativeMethods.HOTKEY_ID);
            if (trayIcon != null) trayIcon.Visible = false;
            try { if (healthListener != null) healthListener.Stop(); } catch { }
            SaveStore();
            base.OnFormClosing(e);
        }

        protected override void WndProc(ref Message m)
        {
            if (m.Msg == NativeMethods.WM_CLIPBOARDUPDATE)
            {
                uint seq = NativeMethods.GetClipboardSequenceNumber();
                if (seq != lastSeq)
                {
                    lastSeq = seq;
                    HandleClipboardChanged();
                }
            }
            else if (m.Msg == NativeMethods.WM_HOTKEY && m.WParam.ToInt32() == NativeMethods.HOTKEY_ID)
            {
                if (!this.Visible) this.Show();
                ToggleExpanded();
                this.Activate();
            }
            base.WndProc(ref m);
        }

        private void LoadStore()
        {
            if (File.Exists(dbFile))
            {
                try { store = json.Deserialize<LocalStoreData>(File.ReadAllText(dbFile, Encoding.UTF8)); } catch { }
            }
            if (store == null)
            {
                var wa = Screen.PrimaryScreen.WorkingArea;
                store = new LocalStoreData
                {
                    deviceId = "win-" + Guid.NewGuid().ToString(),
                    serverUrl = "http://localhost:8080",
                    consentGranted = false,
                    monitoringEnabled = true,
                    isExpanded = false,
                    alwaysOnTop = true,
                    autoCollapse = false,
                    rememberPosition = true,
                    reducedMotion = false,
                    themeMode = "dark",
                    dockEdge = "left",
                    lastSection = "images",
                    windowX = wa.Left,
                    windowY = wa.Top + (wa.Height - S(BODY_H)) / 2,
                    items = new List<ClipboardItem>()
                };
            }
            if (store.items == null) store.items = new List<ClipboardItem>();
            if (string.IsNullOrEmpty(store.dockEdge)) store.dockEdge = "left";
            if (string.IsNullOrEmpty(store.themeMode)) store.themeMode = "dark";
            if (string.IsNullOrEmpty(store.lastSection)) store.lastSection = "images";
            if (string.IsNullOrEmpty(store.deviceId)) store.deviceId = "win-" + Guid.NewGuid().ToString();
            if (string.IsNullOrEmpty(store.serverUrl)) store.serverUrl = "http://localhost:8080";
        }

        private void SaveStore()
        {
            try
            {
                string tmp = dbFile + ".tmp";
                File.WriteAllText(tmp, json.Serialize(store), Encoding.UTF8);
                if (File.Exists(dbFile)) File.Replace(tmp, dbFile, null);
                else File.Move(tmp, dbFile);
            }
            catch { }
        }

        private void LoadVault()
        {
            if (File.Exists(vaultFile))
            {
                try
                {
                    byte[] enc = File.ReadAllBytes(vaultFile);
                    byte[] dec = ProtectedData.Unprotect(enc, null, DataProtectionScope.CurrentUser);
                    vault = json.Deserialize<LicenseVault>(Encoding.UTF8.GetString(dec));
                }
                catch { }
            }
            if (vault == null)
            {
                vault = new LicenseVault { unlocked = false, reason = "Sign in with Print Hub to activate." };
            }
        }

        private void SaveVault()
        {
            try
            {
                byte[] plain = Encoding.UTF8.GetBytes(json.Serialize(vault));
                byte[] enc = ProtectedData.Protect(plain, null, DataProtectionScope.CurrentUser);
                File.WriteAllBytes(vaultFile, enc);
            }
            catch { }
        }

        private void ClearVault()
        {
            vault = new LicenseVault { unlocked = false, reason = "Signed out." };
            if (File.Exists(vaultFile)) File.Delete(vaultFile);
        }

        private void SetupTray()
        {
            Icon appIcon = SystemIcons.Application;
            try { appIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
            trayIcon = new NotifyIcon { Icon = appIcon, Text = "Print Hub Clipboard Companion", Visible = true };
            var menu = new ContextMenuStrip();
            menu.Items.Add("Toggle Device (Ctrl+Shift+V)", null, (s, e) => { this.Show(); ToggleExpanded(); });
            menu.Items.Add("Dock Left (Default)", null, (s, e) => SetDockEdge("left"));
            menu.Items.Add("Dock Right", null, (s, e) => SetDockEdge("right"));
            menu.Items.Add("Dock Top", null, (s, e) => SetDockEdge("top"));
            menu.Items.Add("Dock Bottom", null, (s, e) => SetDockEdge("bottom"));
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add("Settings", null, (s, e) => { this.Show(); SwitchSection("settings"); if (!store.isExpanded) ToggleExpanded(); });
            menu.Items.Add("Quit Companion", null, (s, e) => Application.Exit());
            trayIcon.ContextMenuStrip = menu;
            trayIcon.Click += (s, e) => { this.Show(); this.Activate(); };
        }

        private void SetDockEdge(string edge)
        {
            store.dockEdge = edge;
            var wa = Screen.FromPoint(this.Location).WorkingArea;
            if (edge == "left") { store.windowX = wa.Left; store.windowY = wa.Top + (wa.Height - S(BODY_H)) / 2; }
            else if (edge == "right") { store.windowX = wa.Right - S(HANDLE_THICK); store.windowY = wa.Top + (wa.Height - S(BODY_H)) / 2; }
            else if (edge == "top") { store.windowX = wa.Left + (wa.Width - S(BODY_W)) / 2; store.windowY = wa.Top; }
            else { store.windowX = wa.Left + (wa.Width - S(BODY_W)) / 2; store.windowY = wa.Bottom - S(HANDLE_THICK); }
            SaveStore();
            LayoutWindowForProgress();
        }

        private void ToggleExpanded()
        {
            animTargetExpanded = !animTargetExpanded;
            store.isExpanded = animTargetExpanded;
            SaveStore();
            if (store.reducedMotion)
            {
                animProgress = animTargetExpanded ? 1f : 0f;
                LayoutWindowForProgress();
            }
            else
            {
                animTimer.Start();
            }
        }

        private void OnAnimTick(object sender, EventArgs e)
        {
            float target = animTargetExpanded ? 1f : 0f;
            float step = 0.14f;
            if (Math.Abs(target - animProgress) <= step)
            {
                animProgress = target;
                animTimer.Stop();
            }
            else
            {
                animProgress += (target > animProgress ? step : -step);
            }
            LayoutWindowForProgress();
        }

        private void LayoutWindowForProgress()
        {
            float eased = 1f - (float)Math.Pow(1f - animProgress, 3);
            int bw = S(BODY_W);
            int bh = S(BODY_H);
            int ht = S(HANDLE_THICK);
            int hl = S(HANDLE_LEN);

            var wa = Screen.FromPoint(new Point(store.windowX, store.windowY)).WorkingArea;
            int clampedY = Math.Max(wa.Top + 4, Math.Min(wa.Bottom - bh - 4, store.windowY));
            int clampedX = Math.Max(wa.Left + 4, Math.Min(wa.Right - bw - 4, store.windowX));

            int visibleBodyW = (int)Math.Round(bw * eased);
            int visibleBodyH = (int)Math.Round(bh * eased);

            if (store.dockEdge == "left")
            {
                int w = visibleBodyW + ht;
                this.Bounds = new Rectangle(wa.Left, clampedY, w, bh);
                bodyPanel.Visible = visibleBodyW > 4;
                bodyPanel.Bounds = new Rectangle(visibleBodyW - bw, 0, bw, bh);
                handlePanel.Bounds = new Rectangle(visibleBodyW, (bh - hl) / 2, ht, hl);
            }
            else if (store.dockEdge == "right")
            {
                int w = visibleBodyW + ht;
                this.Bounds = new Rectangle(wa.Right - w, clampedY, w, bh);
                bodyPanel.Visible = visibleBodyW > 4;
                bodyPanel.Bounds = new Rectangle(ht, 0, bw, bh);
                handlePanel.Bounds = new Rectangle(0, (bh - hl) / 2, ht, hl);
            }
            else if (store.dockEdge == "top")
            {
                int h = visibleBodyH + ht;
                this.Bounds = new Rectangle(clampedX, wa.Top, bw, h);
                bodyPanel.Visible = visibleBodyH > 4;
                bodyPanel.Bounds = new Rectangle(0, visibleBodyH - bh, bw, bh);
                handlePanel.Bounds = new Rectangle((bw - hl) / 2, visibleBodyH, hl, ht);
            }
            else // bottom
            {
                int h = visibleBodyH + ht;
                this.Bounds = new Rectangle(clampedX, wa.Bottom - h, bw, h);
                bodyPanel.Visible = visibleBodyH > 4;
                bodyPanel.Bounds = new Rectangle(0, ht, bw, bh);
                handlePanel.Bounds = new Rectangle((bw - hl) / 2, 0, hl, ht);
            }
            handlePanel.Invalidate();
            bodyPanel.Invalidate();
        }

        private void BuildDeviceUI()
        {
            // Small Black Arrow Handle
            handlePanel = new Panel { BackColor = Color.Magenta, Cursor = Cursors.Hand };
            handlePanel.Paint += OnPaintHandle;
            handlePanel.Click += (s, e) => ToggleExpanded();
            tip.SetToolTip(handlePanel, "Print Hub Companion (Ctrl+Shift+V)");

            // Main Handheld Black Enclosure
            bodyPanel = new Panel { BackColor = Color.Magenta, AllowDrop = true };
            bodyPanel.Paint += OnPaintBodyShell;
            bodyPanel.DragEnter += OnWidgetDragEnter;
            bodyPanel.DragDrop += OnWidgetDragDrop;

            // Recessed Internal Display
            screenPanel = new Panel
            {
                Bounds = new Rectangle(S(10), S(10), S(SCREEN_W), S(BODY_H - 20)),
                BackColor = ScreenBg,
                AllowDrop = true
            };
            screenPanel.DragEnter += OnWidgetDragEnter;
            screenPanel.DragDrop += OnWidgetDragDrop;
            screenPanel.MouseWheel += (s, e) => ScrollBy(-e.Delta / 4);

            // Compact Header
            screenHeaderPanel = new Panel
            {
                Bounds = new Rectangle(0, 0, S(SCREEN_W), S(24)),
                BackColor = ScreenBg
            };
            screenHeaderPanel.Paint += (s, e) =>
            {
                e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
                DrawHelpers.DrawBrandGlyph(e.Graphics, S(5), S(5), S(13));
            };
            lblScreenTitle = new Label
            {
                Bounds = new Rectangle(S(21), S(4), S(SCREEN_W - 24), S(16)),
                Font = new Font("Segoe UI", 8f, FontStyle.Bold),
                ForeColor = ScreenText,
                Text = "Saved Images"
            };
            screenHeaderPanel.Controls.Add(lblScreenTitle);

            txtSearch = new TextBox
            {
                Bounds = new Rectangle(S(4), S(25), S(SCREEN_W - 8), S(18)),
                Font = new Font("Segoe UI", 7.5f),
                Visible = false
            };
            txtSearch.TextChanged += (s, e) => { searchQuery = txtSearch.Text.Trim(); scrollOffset = 0; RenderItems(); };

            lblTopArrow = new Label
            {
                Bounds = new Rectangle(0, S(24), S(SCREEN_W), S(12)),
                Text = "▲",
                Font = new Font("Segoe UI", 6.5f),
                TextAlign = ContentAlignment.MiddleCenter,
                ForeColor = ScreenMuted,
                Cursor = Cursors.Hand
            };
            lblTopArrow.Click += (s, e) => ScrollBy(-54);

            viewportPanel = new Panel
            {
                Bounds = new Rectangle(0, S(36), S(SCREEN_W), S(BODY_H - 20 - 48)),
                BackColor = ScreenBg,
                AllowDrop = true
            };
            viewportPanel.MouseWheel += (s, e) => ScrollBy(-e.Delta / 4);
            viewportPanel.DragEnter += OnWidgetDragEnter;
            viewportPanel.DragDrop += OnWidgetDragDrop;

            scrollContentPanel = new Panel
            {
                Location = new Point(0, 0),
                Width = S(SCREEN_W),
                Height = S(260),
                BackColor = ScreenBg
            };
            scrollContentPanel.MouseWheel += (s, e) => ScrollBy(-e.Delta / 4);
            viewportPanel.Controls.Add(scrollContentPanel);

            lblBottomArrow = new Label
            {
                Bounds = new Rectangle(0, S(BODY_H - 20 - 12), S(SCREEN_W), S(12)),
                Text = "▼",
                Font = new Font("Segoe UI", 6.5f),
                TextAlign = ContentAlignment.MiddleCenter,
                ForeColor = ScreenMuted,
                Cursor = Cursors.Hand
            };
            lblBottomArrow.Click += (s, e) => ScrollBy(54);

            subViewPanel = new Panel
            {
                Bounds = new Rectangle(0, S(24), S(SCREEN_W), S(BODY_H - 20 - 24)),
                BackColor = ScreenBg,
                Visible = false
            };

            lblToast = new Label
            {
                Bounds = new Rectangle(S(6), S(BODY_H - 42), S(SCREEN_W - 12), S(18)),
                BackColor = AccentBlue,
                ForeColor = Color.White,
                Font = new Font("Segoe UI", 7f, FontStyle.Bold),
                TextAlign = ContentAlignment.MiddleCenter,
                Visible = false
            };

            screenPanel.Controls.AddRange(new Control[] { screenHeaderPanel, txtSearch, lblTopArrow, viewportPanel, lblBottomArrow, subViewPanel, lblToast });
            lblToast.BringToFront();

            // Right-Side Physical Controls Strip
            rightStripPanel = new Panel
            {
                Bounds = new Rectangle(S(10 + SCREEN_W + 4), S(12), S(STRIP_W), S(BODY_H - 24)),
                BackColor = ShellBg
            };

            int bx = S(4), bw = S(24), bh = S(22);
            btnNavSettings = new SideIconButton { Bounds = new Rectangle(bx, S(4), bw, bh), IconKind = "settings" };
            btnNavCopy = new SideIconButton { Bounds = new Rectangle(bx, S(34), bw, bh), IconKind = "copy" };
            btnNavImages = new SideIconButton { Bounds = new Rectangle(bx, S(60), bw, bh), IconKind = "images" };
            btnNavFiles = new SideIconButton { Bounds = new Rectangle(bx, S(86), bw, bh), IconKind = "files" };
            btnNavPinned = new SideIconButton { Bounds = new Rectangle(bx, S(112), bw, bh), IconKind = "pinned" };
            btnNavAdd = new SideIconButton { Bounds = new Rectangle(bx, S(144), bw, bh), IconKind = "add" };

            btnNavSettings.Click += (s, e) => SwitchSection("settings");
            btnNavCopy.Click += (s, e) => SwitchSection("copy");
            btnNavImages.Click += (s, e) => SwitchSection("images");
            btnNavFiles.Click += (s, e) => SwitchSection("files");
            btnNavPinned.Click += (s, e) => SwitchSection("pinned");
            btnNavAdd.Click += (s, e) => TriggerManualAdd();

            tip.SetToolTip(btnNavSettings, "Settings");
            tip.SetToolTip(btnNavCopy, "Copy / Text");
            tip.SetToolTip(btnNavImages, "Saved Images");
            tip.SetToolTip(btnNavFiles, "Files");
            tip.SetToolTip(btnNavPinned, "Pinned");
            tip.SetToolTip(btnNavAdd, "Add Item");

            // Rubber Scroll Wheel + Directional Up/Down controls at lower-right
            btnWheelUp = new SideIconButton { Bounds = new Rectangle(bx, S(214), bw, S(14)), IconKind = "up" };
            rubberWheel = new RubberScrollWheelControl { Bounds = new Rectangle(bx + S(2), S(230), bw - S(4), S(62)) };
            btnWheelDown = new SideIconButton { Bounds = new Rectangle(bx, S(294), bw, S(14)), IconKind = "down" };

            btnWheelUp.MouseDown += (s, e) => { ScrollBy(-40); holdScrollDir = -1; holdScrollTimer.Start(); };
            btnWheelUp.MouseUp += (s, e) => holdScrollTimer.Stop();
            btnWheelDown.MouseDown += (s, e) => { ScrollBy(40); holdScrollDir = 1; holdScrollTimer.Start(); };
            btnWheelDown.MouseUp += (s, e) => holdScrollTimer.Stop();
            rubberWheel.ScrollDelta += (delta) => ScrollBy(delta);

            tip.SetToolTip(rubberWheel, "Rubber Scroll Wheel (drag or roll)");

            rightStripPanel.Controls.AddRange(new Control[] {
                btnNavSettings, btnNavCopy, btnNavImages, btnNavFiles, btnNavPinned, btnNavAdd,
                btnWheelUp, rubberWheel, btnWheelDown
            });

            bodyPanel.Controls.Add(screenPanel);
            bodyPanel.Controls.Add(rightStripPanel);
            this.Controls.Add(bodyPanel);
            this.Controls.Add(handlePanel);
        }

        private void OnPaintHandle(object sender, PaintEventArgs e)
        {
            var g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.Clear(Color.Magenta);

            RectangleF r = new RectangleF(0, 0, handlePanel.Width - 1, handlePanel.Height - 1);
            using (var gp = DrawHelpers.RoundedRect(r, S(8)))
            using (var bg = new SolidBrush(ShellBg))
            using (var pen = new Pen(ShellBorder, 1.2f))
            {
                g.FillPath(bg, gp);
                g.DrawPath(pen, gp);
            }

            float cx = handlePanel.Width / 2f;
            float cy = handlePanel.Height / 2f;
            float arm = S(4);
            bool open = animTargetExpanded;
            PointF[] pts;
            if (store.dockEdge == "left")
            {
                pts = open
                    ? new[] { new PointF(cx + arm * 0.5f, cy - arm), new PointF(cx - arm * 0.5f, cy), new PointF(cx + arm * 0.5f, cy + arm) }
                    : new[] { new PointF(cx - arm * 0.5f, cy - arm), new PointF(cx + arm * 0.5f, cy), new PointF(cx - arm * 0.5f, cy + arm) };
            }
            else if (store.dockEdge == "right")
            {
                pts = open
                    ? new[] { new PointF(cx - arm * 0.5f, cy - arm), new PointF(cx + arm * 0.5f, cy), new PointF(cx - arm * 0.5f, cy + arm) }
                    : new[] { new PointF(cx + arm * 0.5f, cy - arm), new PointF(cx - arm * 0.5f, cy), new PointF(cx + arm * 0.5f, cy + arm) };
            }
            else if (store.dockEdge == "top")
            {
                pts = open
                    ? new[] { new PointF(cx - arm, cy + arm * 0.5f), new PointF(cx, cy - arm * 0.5f), new PointF(cx + arm, cy + arm * 0.5f) }
                    : new[] { new PointF(cx - arm, cy - arm * 0.5f), new PointF(cx, cy + arm * 0.5f), new PointF(cx + arm, cy - arm * 0.5f) };
            }
            else
            {
                pts = open
                    ? new[] { new PointF(cx - arm, cy - arm * 0.5f), new PointF(cx, cy + arm * 0.5f), new PointF(cx + arm, cy - arm * 0.5f) }
                    : new[] { new PointF(cx - arm, cy + arm * 0.5f), new PointF(cx, cy - arm * 0.5f), new PointF(cx + arm, cy + arm * 0.5f) };
            }

            using (var chev = new Pen(Color.White, 1.8f) { StartCap = LineCap.Round, EndCap = LineCap.Round, LineJoin = LineJoin.Round })
            {
                g.DrawLines(chev, pts);
            }
        }

        private void OnPaintBodyShell(object sender, PaintEventArgs e)
        {
            var g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.Clear(Color.Magenta);

            RectangleF outer = new RectangleF(0, 0, bodyPanel.Width - 1, bodyPanel.Height - 1);
            using (var gp = DrawHelpers.RoundedRect(outer, S(20)))
            using (var bg = new LinearGradientBrush(outer, Color.FromArgb(24, 27, 34), Color.FromArgb(14, 16, 20), LinearGradientMode.ForwardDiagonal))
            using (var highlight = new Pen(Color.FromArgb(52, 58, 70), 1.4f))
            {
                g.FillPath(bg, gp);
                g.DrawPath(highlight, gp);
            }

            // Recessed display bezel
            RectangleF scr = new RectangleF(S(9), S(9), S(SCREEN_W + 2), S(BODY_H - 18));
            using (var gpScr = DrawHelpers.RoundedRect(scr, S(10)))
            using (var bezel = new Pen(Color.FromArgb(40, 46, 58), 1f))
            {
                g.DrawPath(bezel, gpScr);
            }
        }

        private void OnDeviceKeyDown(object sender, KeyEventArgs e)
        {
            if (e.KeyCode == Keys.Up) { ScrollBy(-36); rubberWheel.NudgeVisual(-6); e.Handled = true; }
            else if (e.KeyCode == Keys.Down) { ScrollBy(36); rubberWheel.NudgeVisual(6); e.Handled = true; }
            else if (e.KeyCode == Keys.Escape && !string.IsNullOrEmpty(activeSubView))
            {
                activeSubView = "";
                RenderCurrentView();
                e.Handled = true;
            }
        }

        private void ScrollBy(int delta)
        {
            if (maxScrollOffset <= 0) { scrollOffset = 0; UpdateScrollArrows(); return; }
            scrollOffset = Math.Max(0, Math.Min(maxScrollOffset, scrollOffset + delta));
            scrollContentPanel.Top = -scrollOffset;
            UpdateScrollArrows();
        }

        private void UpdateScrollArrows()
        {
            bool canUp = scrollOffset > 2;
            bool canDown = scrollOffset < maxScrollOffset - 2;
            lblTopArrow.ForeColor = canUp ? ScreenText : Color.FromArgb(45, 52, 66);
            lblBottomArrow.ForeColor = canDown ? ScreenText : Color.FromArgb(45, 52, 66);
        }

        private void ShowToast(string msg)
        {
            statusToast = msg;
            toastUntil = DateTime.UtcNow.AddSeconds(2.2);
            lblToast.Text = msg;
            lblToast.Visible = true;
            var t = new System.Windows.Forms.Timer { Interval = 2200 };
            t.Tick += (s, e) => { t.Stop(); t.Dispose(); if (!lblToast.IsDisposed) lblToast.Visible = false; };
            t.Start();
        }

        private void SwitchSection(string sec)
        {
            activeSection = sec;
            activeSubView = "";
            scrollOffset = 0;
            store.lastSection = sec;
            SaveStore();
            RenderCurrentView();
        }

        private void RenderCurrentView()
        {
            screenPanel.BackColor = ScreenBg;
            screenHeaderPanel.BackColor = ScreenBg;
            viewportPanel.BackColor = ScreenBg;
            scrollContentPanel.BackColor = ScreenBg;
            subViewPanel.BackColor = ScreenBg;
            lblScreenTitle.ForeColor = ScreenText;

            btnNavSettings.IsActive = activeSection == "settings";
            btnNavCopy.IsActive = activeSection == "copy";
            btnNavImages.IsActive = activeSection == "images";
            btnNavFiles.IsActive = activeSection == "files";
            btnNavPinned.IsActive = activeSection == "pinned";
            btnNavSettings.Invalidate();
            btnNavCopy.Invalidate();
            btnNavImages.Invalidate();
            btnNavFiles.Invalidate();
            btnNavPinned.Invalidate();

            if (activeSection == "copy") lblScreenTitle.Text = "Copy";
            else if (activeSection == "images") lblScreenTitle.Text = "Saved Images";
            else if (activeSection == "files") lblScreenTitle.Text = "Files";
            else if (activeSection == "pinned") lblScreenTitle.Text = "Pinned";
            else lblScreenTitle.Text = "Settings";

            if (!string.IsNullOrEmpty(activeSubView))
            {
                viewportPanel.Visible = false;
                lblTopArrow.Visible = false;
                lblBottomArrow.Visible = false;
                subViewPanel.Visible = true;
                RenderSubView();
                return;
            }

            subViewPanel.Visible = false;
            viewportPanel.Visible = true;
            lblTopArrow.Visible = true;
            lblBottomArrow.Visible = true;

            if (activeSection == "settings")
            {
                RenderSettings();
            }
            else if (!vault.unlocked)
            {
                RenderLockedScreen();
            }
            else if (!store.consentGranted)
            {
                RenderConsentScreen();
            }
            else
            {
                RenderItems();
            }
        }

        private void RenderLockedScreen()
        {
            scrollContentPanel.Controls.Clear();
            int w = S(SCREEN_W);
            var pnl = new Panel { Bounds = new Rectangle(S(6), S(10), w - S(12), S(210)), BackColor = CardBg };
            pnl.Controls.Add(new Label
            {
                Bounds = new Rectangle(S(6), S(10), w - S(24), S(20)),
                Text = string.IsNullOrEmpty(vault.userEmail) ? "Sign In Required" : "Membership Locked",
                Font = new Font("Segoe UI", 8f, FontStyle.Bold),
                ForeColor = ScreenText
            });
            pnl.Controls.Add(new Label
            {
                Bounds = new Rectangle(S(6), S(32), w - S(24), S(64)),
                Text = string.IsNullOrEmpty(vault.reason) ? "Sign in with Print Hub to unlock." : vault.reason,
                Font = new Font("Segoe UI", 7.2f),
                ForeColor = ScreenMuted
            });
            var btn = new Button
            {
                Bounds = new Rectangle(S(6), S(104), w - S(24), S(26)),
                Text = string.IsNullOrEmpty(vault.userEmail) ? "Open Login" : "Manage Account",
                FlatStyle = FlatStyle.Flat,
                BackColor = AccentBlue,
                ForeColor = Color.White,
                Font = new Font("Segoe UI", 7.5f, FontStyle.Bold)
            };
            btn.FlatAppearance.BorderSize = 0;
            btn.Click += (s, e) => { activeSection = "settings"; activeSubView = "login"; RenderCurrentView(); };
            pnl.Controls.Add(btn);

            if (!string.IsNullOrEmpty(vault.userEmail))
            {
                var btnRenew = new Button
                {
                    Bounds = new Rectangle(S(6), S(136), w - S(24), S(24)),
                    Text = "Renew Print Hub",
                    FlatStyle = FlatStyle.Flat,
                    BackColor = CardBorder,
                    ForeColor = ScreenText,
                    Font = new Font("Segoe UI", 7f)
                };
                btnRenew.FlatAppearance.BorderSize = 0;
                btnRenew.Click += (s, e) => { try { Process.Start(store.serverUrl.TrimEnd('/') + "/operator/settings"); } catch { } };
                pnl.Controls.Add(btnRenew);
            }

            scrollContentPanel.Controls.Add(pnl);
            scrollContentPanel.Height = S(230);
            maxScrollOffset = 0;
            scrollOffset = 0;
            scrollContentPanel.Top = 0;
            UpdateScrollArrows();
        }

        private void RenderConsentScreen()
        {
            scrollContentPanel.Controls.Clear();
            int w = S(SCREEN_W);
            var pnl = new Panel { Bounds = new Rectangle(S(6), S(10), w - S(12), S(210)), BackColor = CardBg };
            pnl.Controls.Add(new Label
            {
                Bounds = new Rectangle(S(6), S(10), w - S(24), S(20)),
                Text = "Privacy Consent",
                Font = new Font("Segoe UI", 8f, FontStyle.Bold),
                ForeColor = ScreenText
            });
            pnl.Controls.Add(new Label
            {
                Bounds = new Rectangle(S(6), S(32), w - S(24), S(96)),
                Text = "All copied text, images & files stay local on this PC. Password managers & secrets are auto-ignored.",
                Font = new Font("Segoe UI", 7.2f),
                ForeColor = ScreenMuted
            });
            var btn = new Button
            {
                Bounds = new Rectangle(S(6), S(136), w - S(24), S(28)),
                Text = "Enable Monitoring",
                FlatStyle = FlatStyle.Flat,
                BackColor = AccentBlue,
                ForeColor = Color.White,
                Font = new Font("Segoe UI", 7.2f, FontStyle.Bold)
            };
            btn.FlatAppearance.BorderSize = 0;
            btn.Click += (s, e) => { store.consentGranted = true; store.monitoringEnabled = true; SaveStore(); RenderCurrentView(); };
            pnl.Controls.Add(btn);

            scrollContentPanel.Controls.Add(pnl);
            scrollContentPanel.Height = S(230);
            maxScrollOffset = 0;
            scrollOffset = 0;
            scrollContentPanel.Top = 0;
            UpdateScrollArrows();
        }

        private List<ClipboardItem> GetFilteredItems()
        {
            IEnumerable<ClipboardItem> q = store.items;
            if (activeSection == "copy") q = q.Where(x => x.type == "text");
            else if (activeSection == "images") q = q.Where(x => x.type == "image");
            else if (activeSection == "files") q = q.Where(x => x.type == "file");
            else if (activeSection == "pinned") q = q.Where(x => x.isPinned);

            if (!string.IsNullOrEmpty(searchQuery))
            {
                string s = searchQuery.ToLowerInvariant();
                q = q.Where(x => ((x.content ?? "") + " " + (x.fileName ?? "") + " " + (x.sourceApp ?? "")).ToLowerInvariant().Contains(s));
            }
            return q.ToList();
        }

        private void RenderItems()
        {
            scrollContentPanel.Controls.Clear();
            var list = GetFilteredItems();
            int w = S(SCREEN_W);
            int pad = S(5);
            int cardW = w - pad * 2;
            int y = S(4);

            if (list.Count == 0)
            {
                var emptyPnl = new Panel { Bounds = new Rectangle(pad, S(14), cardW, S(160)), BackColor = CardBg };
                string msg = activeSection == "copy" ? "No copied text yet.\nCopy text or add manually."
                    : activeSection == "images" ? "No images yet.\nCopy, drag here, or add image."
                    : activeSection == "files" ? "No files yet.\nDrag files here or add files."
                    : "No pinned items yet.\nPin items to keep them here.";
                emptyPnl.Controls.Add(new Label
                {
                    Bounds = new Rectangle(S(6), S(14), cardW - S(12), S(68)),
                    Text = msg,
                    Font = new Font("Segoe UI", 7.3f),
                    ForeColor = ScreenMuted,
                    TextAlign = ContentAlignment.MiddleCenter
                });
                if (activeSection != "pinned")
                {
                    var addBtn = new Button
                    {
                        Bounds = new Rectangle(S(8), S(92), cardW - S(16), S(26)),
                        Text = activeSection == "copy" ? "+ Add Text" : (activeSection == "images" ? "+ Add Image" : "+ Add Files"),
                        FlatStyle = FlatStyle.Flat,
                        BackColor = AccentBlue,
                        ForeColor = Color.White,
                        Font = new Font("Segoe UI", 7.3f, FontStyle.Bold)
                    };
                    addBtn.FlatAppearance.BorderSize = 0;
                    addBtn.Click += (s, e) => TriggerManualAdd();
                    emptyPnl.Controls.Add(addBtn);
                }
                scrollContentPanel.Controls.Add(emptyPnl);
                scrollContentPanel.Height = S(200);
                maxScrollOffset = 0;
                scrollOffset = 0;
                scrollContentPanel.Top = 0;
                UpdateScrollArrows();
                return;
            }

            foreach (var item in list)
            {
                int cardH = item.type == "image" ? S(72) : S(54);
                var card = BuildItemCard(item, cardW, cardH);
                card.Location = new Point(pad, y);
                scrollContentPanel.Controls.Add(card);
                y += cardH + S(6);
            }

            scrollContentPanel.Height = Math.Max(viewportPanel.Height, y + S(6));
            maxScrollOffset = Math.Max(0, scrollContentPanel.Height - viewportPanel.Height);
            scrollOffset = Math.Min(scrollOffset, maxScrollOffset);
            scrollContentPanel.Top = -scrollOffset;
            UpdateScrollArrows();
        }

        private Panel BuildItemCard(ClipboardItem item, int w, int h)
        {
            var card = new Panel { Size = new Size(w, h), BackColor = CardBg, Cursor = Cursors.Hand };
            card.Paint += (s, e) =>
            {
                e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
                using (var gp = DrawHelpers.RoundedRect(new RectangleF(0, 0, w - 1, h - 1), S(8)))
                using (var pen = new Pen(item.isPinned ? AccentBlueLight : CardBorder, item.isPinned ? 1.3f : 1f))
                {
                    e.Graphics.DrawPath(pen, gp);
                }
            };

            Point downPt = Point.Empty;
            bool dragStarted = false;

            MouseEventHandler onDown = (s, e) =>
            {
                if (e.Button == MouseButtons.Left) { downPt = e.Location; dragStarted = false; }
            };
            MouseEventHandler onMove = (s, e) =>
            {
                if (e.Button == MouseButtons.Left && !dragStarted &&
                    (Math.Abs(e.X - downPt.X) > 6 || Math.Abs(e.Y - downPt.Y) > 6))
                {
                    dragStarted = true;
                    StartItemDrag(item);
                }
            };

            if (item.type == "image")
            {
                var pic = new PictureBox
                {
                    Bounds = new Rectangle(S(4), S(4), w - S(8), h - S(8)),
                    SizeMode = PictureBoxSizeMode.Zoom,
                    BackColor = Color.Transparent,
                    Cursor = Cursors.Hand
                };
                string p = !string.IsNullOrEmpty(item.thumbnailPath) && File.Exists(item.thumbnailPath) ? item.thumbnailPath : item.imagePath;
                if (!string.IsNullOrEmpty(p) && File.Exists(p))
                {
                    try { using (var fs = File.OpenRead(p)) pic.Image = Image.FromStream(fs); } catch { }
                }
                pic.MouseDown += onDown;
                pic.MouseMove += onMove;
                pic.Click += (s, e) => { if (!dragStarted) OpenItemPreview(item); };
                pic.MouseWheel += (s, e) => ScrollBy(-e.Delta / 4);
                card.Controls.Add(pic);
            }
            else if (item.type == "file")
            {
                var badge = new Label
                {
                    Bounds = new Rectangle(S(5), S(8), S(28), S(20)),
                    BackColor = AccentBlue,
                    ForeColor = Color.White,
                    Font = new Font("Segoe UI", 6.2f, FontStyle.Bold),
                    Text = string.IsNullOrEmpty(item.fileExt) ? "FILE" : item.fileExt.TrimStart('.').ToUpperInvariant(),
                    TextAlign = ContentAlignment.MiddleCenter
                };
                var lbl = new Label
                {
                    Bounds = new Rectangle(S(36), S(6), w - S(40), S(28)),
                    Font = new Font("Segoe UI", 7.1f, FontStyle.Bold),
                    ForeColor = ScreenText,
                    Text = item.fileName ?? "File"
                };
                var meta = new Label
                {
                    Bounds = new Rectangle(S(5), S(34), w - S(10), S(14)),
                    Font = new Font("Segoe UI", 6.4f),
                    ForeColor = ScreenMuted,
                    Text = FormatBytes(item.byteSize)
                };
                foreach (Control c in new Control[] { badge, lbl, meta })
                {
                    c.MouseDown += onDown;
                    c.MouseMove += onMove;
                    c.Click += (s, e) => { if (!dragStarted) OpenItemPreview(item); };
                    c.MouseWheel += (s, e) => ScrollBy(-e.Delta / 4);
                    card.Controls.Add(c);
                }
            }
            else
            {
                var lbl = new Label
                {
                    Bounds = new Rectangle(S(6), S(5), w - S(12), S(32)),
                    Font = new Font("Segoe UI", 7.2f),
                    ForeColor = ScreenText,
                    Text = item.preview ?? item.content ?? ""
                };
                var meta = new Label
                {
                    Bounds = new Rectangle(S(6), S(37), w - S(12), S(13)),
                    Font = new Font("Segoe UI", 6.2f),
                    ForeColor = ScreenMuted,
                    Text = (item.isPinned ? "PIN · " : "") + (item.sourceApp ?? "Clipboard")
                };
                foreach (Control c in new Control[] { lbl, meta })
                {
                    c.MouseDown += onDown;
                    c.MouseMove += onMove;
                    c.Click += (s, e) => { if (!dragStarted) OpenItemPreview(item); };
                    c.MouseWheel += (s, e) => ScrollBy(-e.Delta / 4);
                    card.Controls.Add(c);
                }
            }

            // Context menu for quick actions
            var ctx = new ContextMenuStrip();
            ctx.Items.Add("Copy", null, (s, e) => CopyItemToClipboard(item));
            ctx.Items.Add(item.isPinned ? "Unpin" : "Pin", null, (s, e) => TogglePin(item));
            if (item.type == "file" && !string.IsNullOrEmpty(item.filePath) && File.Exists(item.filePath))
            {
                ctx.Items.Add("Open File", null, (s, e) => { try { Process.Start(item.filePath); } catch { } });
            }
            ctx.Items.Add("Delete", null, (s, e) => DeleteItem(item));
            card.ContextMenuStrip = ctx;

            return card;
        }

        private void OpenItemPreview(ClipboardItem item)
        {
            previewItem = item;
            activeSubView = "preview";
            RenderCurrentView();
        }

        private void StartItemDrag(ClipboardItem item)
        {
            try
            {
                var data = new DataObject();
                Image dragImg = null;
                if (item.type == "text" && !string.IsNullOrEmpty(item.content))
                {
                    data.SetText(item.content, TextDataFormat.UnicodeText);
                }
                else if (item.type == "image" && !string.IsNullOrEmpty(item.imagePath) && File.Exists(item.imagePath))
                {
                    var list = new System.Collections.Specialized.StringCollection();
                    list.Add(item.imagePath);
                    data.SetFileDropList(list);
                    using (var fs = File.OpenRead(item.imagePath)) dragImg = Image.FromStream(fs);
                    data.SetImage(new Bitmap(dragImg));
                }
                else if (item.type == "file" && !string.IsNullOrEmpty(item.filePath) && File.Exists(item.filePath))
                {
                    var list = new System.Collections.Specialized.StringCollection();
                    list.Add(item.filePath);
                    data.SetFileDropList(list);
                }
                else return;

                activeDragPreview = new DragPreviewForm(dragImg, item.type == "text" ? (item.preview ?? item.content) : item.fileName);
                activeDragPreview.Location = new Point(Cursor.Position.X + 14, Cursor.Position.Y + 14);
                activeDragPreview.Show();

                GiveFeedbackEventHandler gf = (s, e) =>
                {
                    if (activeDragPreview != null && !activeDragPreview.IsDisposed)
                    {
                        activeDragPreview.Location = new Point(Cursor.Position.X + 14, Cursor.Position.Y + 14);
                    }
                };
                this.GiveFeedback += gf;
                try { this.DoDragDrop(data, DragDropEffects.Copy); }
                finally
                {
                    this.GiveFeedback -= gf;
                    if (activeDragPreview != null) { activeDragPreview.Close(); activeDragPreview.Dispose(); activeDragPreview = null; }
                    if (dragImg != null) dragImg.Dispose();
                }
            }
            catch { }
        }

        private void RenderSubView()
        {
            subViewPanel.Controls.Clear();
            int w = S(SCREEN_W);
            int h = subViewPanel.Height;

            var btnBack = new Button
            {
                Bounds = new Rectangle(S(4), S(2), S(54), S(20)),
                Text = "‹ Back",
                FlatStyle = FlatStyle.Flat,
                BackColor = CardBg,
                ForeColor = ScreenText,
                Font = new Font("Segoe UI", 7f, FontStyle.Bold)
            };
            btnBack.FlatAppearance.BorderSize = 0;
            btnBack.Click += (s, e) => { activeSubView = ""; RenderCurrentView(); };
            subViewPanel.Controls.Add(btnBack);

            if (activeSubView == "preview" && previewItem != null)
            {
                if (previewItem.type == "image" && File.Exists(previewItem.imagePath))
                {
                    var pic = new PictureBox
                    {
                        Bounds = new Rectangle(S(4), S(26), w - S(8), h - S(94)),
                        SizeMode = PictureBoxSizeMode.Zoom,
                        BackColor = CardBg
                    };
                    try { using (var fs = File.OpenRead(previewItem.imagePath)) pic.Image = Image.FromStream(fs); } catch { }
                    subViewPanel.Controls.Add(pic);
                }
                else
                {
                    var tb = new TextBox
                    {
                        Bounds = new Rectangle(S(4), S(26), w - S(8), h - S(94)),
                        Multiline = true,
                        ReadOnly = true,
                        ScrollBars = ScrollBars.Vertical,
                        BackColor = CardBg,
                        ForeColor = ScreenText,
                        BorderStyle = BorderStyle.FixedSingle,
                        Font = new Font("Segoe UI", 7.4f),
                        Text = previewItem.type == "file" ? (previewItem.fileName + "\r\n" + FormatBytes(previewItem.byteSize) + "\r\n" + previewItem.filePath) : (previewItem.content ?? "")
                    };
                    subViewPanel.Controls.Add(tb);
                }

                int by = h - S(62);
                var bCopy = MakeMiniBtn("Copy", S(4), by, (w - S(12)) / 2, S(26), AccentBlue, Color.White);
                bCopy.Click += (s, e) => CopyItemToClipboard(previewItem);
                var bPin = MakeMiniBtn(previewItem.isPinned ? "Unpin" : "Pin", S(8) + (w - S(12)) / 2, by, (w - S(12)) / 2, S(26), CardBg, ScreenText);
                bPin.Click += (s, e) => { TogglePin(previewItem); RenderSubView(); };

                var bDel = MakeMiniBtn("Delete", S(4), by + S(30), w - S(8), S(24), Color.FromArgb(185, 28, 28), Color.White);
                bDel.Click += (s, e) => { DeleteItem(previewItem); activeSubView = ""; RenderCurrentView(); };
                subViewPanel.Controls.AddRange(new Control[] { bCopy, bPin, bDel });
            }
            else if (activeSubView == "addtext")
            {
                var txt = new TextBox
                {
                    Bounds = new Rectangle(S(4), S(26), w - S(8), h - S(96)),
                    Multiline = true,
                    ScrollBars = ScrollBars.Vertical,
                    BackColor = CardBg,
                    ForeColor = ScreenText,
                    Font = new Font("Segoe UI", 7.5f)
                };
                var bPaste = MakeMiniBtn("Paste", S(4), h - S(66), (w - S(12)) / 2, S(24), CardBg, ScreenText);
                bPaste.Click += (s, e) => { try { if (Clipboard.ContainsText()) txt.Text = Clipboard.GetText(); } catch { } };
                var bNotepad = MakeMiniBtn("Notepad", S(8) + (w - S(12)) / 2, h - S(66), (w - S(12)) / 2, S(24), CardBg, ScreenText);
                bNotepad.Click += (s, e) => OpenExternalNotepadImport();

                var bSave = MakeMiniBtn("Save Text", S(4), h - S(38), w - S(8), S(28), AccentBlue, Color.White);
                bSave.Click += (s, e) =>
                {
                    string val = txt.Text;
                    if (!string.IsNullOrWhiteSpace(val))
                    {
                        AddTextItem(val, "Manual Entry");
                        activeSubView = "";
                        RenderCurrentView();
                        ShowToast("Text saved");
                    }
                };
                subViewPanel.Controls.AddRange(new Control[] { txt, bPaste, bNotepad, bSave });
            }
            else if (activeSubView == "login")
            {
                int y = S(28);
                var tSrv = new TextBox { Bounds = new Rectangle(S(4), y, w - S(8), S(20)), Text = store.serverUrl, Font = new Font("Segoe UI", 7f) }; y += S(24);
                var tMail = new TextBox { Bounds = new Rectangle(S(4), y, w - S(8), S(20)), Text = string.IsNullOrEmpty(vault.userEmail) ? "owner@printhub.local" : vault.userEmail, Font = new Font("Segoe UI", 7f) }; y += S(24);
                var tPass = new TextBox { Bounds = new Rectangle(S(4), y, w - S(8), S(20)), UseSystemPasswordChar = true, Text = "demo123", Font = new Font("Segoe UI", 7f) }; y += S(26);
                var lblErr = new Label { Bounds = new Rectangle(S(4), y, w - S(8), S(36)), ForeColor = Color.FromArgb(248, 113, 113), Font = new Font("Segoe UI", 6.8f) }; y += S(40);
                var bIn = MakeMiniBtn("Sign In", S(4), y, w - S(8), S(26), AccentBlue, Color.White);
                bIn.Click += async (s, e) =>
                {
                    bIn.Enabled = false;
                    store.serverUrl = tSrv.Text.Trim().TrimEnd('/');
                    SaveStore();
                    string err = await LoginAsync(tMail.Text.Trim(), tPass.Text);
                    bIn.Enabled = true;
                    if (err == null) { activeSubView = ""; activeSection = "images"; RenderCurrentView(); ShowToast("Signed in"); }
                    else lblErr.Text = err;
                };
                subViewPanel.Controls.AddRange(new Control[] { tSrv, tMail, tPass, lblErr, bIn });
            }
            else if (activeSubView == "updates")
            {
                var lblVer = new Label
                {
                    Bounds = new Rectangle(S(4), S(28), w - S(8), S(18)),
                    Text = "Current: v" + APP_VERSION,
                    Font = new Font("Segoe UI", 7.4f, FontStyle.Bold),
                    ForeColor = ScreenText
                };
                var lblUpd = new Label
                {
                    Bounds = new Rectangle(S(4), S(48), w - S(8), S(74)),
                    Text = updateStatusText,
                    Font = new Font("Segoe UI", 7f),
                    ForeColor = ScreenMuted
                };
                var prog = new ProgressBar
                {
                    Bounds = new Rectangle(S(4), S(126), w - S(8), S(12)),
                    Value = Math.Max(0, Math.Min(100, downloadProgress)),
                    Visible = isDownloadingUpdate || downloadProgress > 0
                };
                var bCheck = MakeMiniBtn("Check Updates", S(4), S(146), w - S(8), S(26), AccentBlue, Color.White);
                bCheck.Click += async (s, e) => { await CheckForUpdatesAsync(); RenderSubView(); };

                subViewPanel.Controls.AddRange(new Control[] { lblVer, lblUpd, prog, bCheck });

                if (!string.IsNullOrEmpty(availableDownloadUrl) && string.IsNullOrEmpty(downloadedInstallerPath))
                {
                    var bDl = MakeMiniBtn("Download Update", S(4), S(176), w - S(8), S(26), Color.FromArgb(16, 185, 129), Color.White);
                    bDl.Enabled = !isDownloadingUpdate;
                    bDl.Click += async (s, e) => { await DownloadAndVerifyUpdateAsync(); RenderSubView(); };
                    subViewPanel.Controls.Add(bDl);
                }
                else if (!string.IsNullOrEmpty(downloadedInstallerPath) && File.Exists(downloadedInstallerPath))
                {
                    var bInst = MakeMiniBtn("Restart & Install", S(4), S(176), w - S(8), S(26), Color.FromArgb(16, 185, 129), Color.White);
                    bInst.Click += (s, e) => { try { Process.Start(downloadedInstallerPath); Application.Exit(); } catch { } };
                    subViewPanel.Controls.Add(bInst);
                }
            }
        }

        private Button MakeMiniBtn(string text, int x, int y, int w, int h, Color bg, Color fg)
        {
            var b = new Button
            {
                Bounds = new Rectangle(x, y, w, h),
                Text = text,
                FlatStyle = FlatStyle.Flat,
                BackColor = bg,
                ForeColor = fg,
                Font = new Font("Segoe UI", 7.1f, FontStyle.Bold),
                Cursor = Cursors.Hand
            };
            b.FlatAppearance.BorderSize = 0;
            return b;
        }

        private void RenderSettings()
        {
            scrollContentPanel.Controls.Clear();
            int w = S(SCREEN_W);
            int cw = w - S(10);
            int y = S(4);

            // 1. Account & Login
            y = AddSettingHeader("Account & Login", y, cw);
            y = AddSettingText(string.IsNullOrEmpty(vault.userEmail) ? "Not signed in" : vault.userEmail, y, cw);
            y = AddSettingButton(string.IsNullOrEmpty(vault.userEmail) ? "Sign In" : "Switch Account", y, cw, AccentBlue, () => { activeSubView = "login"; RenderCurrentView(); });
            if (!string.IsNullOrEmpty(vault.userEmail))
            {
                y = AddSettingButton("Logout", y, cw, CardBg, () => { ClearVault(); RenderCurrentView(); });
            }

            // 2. Membership
            y = AddSettingHeader("Membership", y, cw);
            string tier = string.IsNullOrEmpty(vault.planTier) ? "NONE" : vault.planTier.ToUpperInvariant();
            string st = vault.unlocked ? "ACTIVE" : "LOCKED";
            y = AddSettingText(tier + " · " + st, y, cw);
            y = AddSettingButton("Verify Status", y, cw, CardBg, async () => { await VerifyOrRefreshLicenseAsync(); RenderCurrentView(); });

            // 3. Device Management
            y = AddSettingHeader("Device", y, cw);
            y = AddSettingText(Environment.MachineName + (vault.maxDevices > 0 ? (" (" + vault.activeDevices + "/" + vault.maxDevices + " PCs)") : ""), y, cw);

            // 4. Clipboard Monitoring
            y = AddSettingHeader("Monitoring", y, cw);
            y = AddSettingButton("Capture: " + (store.monitoringEnabled ? "ON" : "PAUSED"), y, cw, store.monitoringEnabled ? Color.FromArgb(16, 185, 129) : CardBg, () =>
            {
                store.monitoringEnabled = !store.monitoringEnabled;
                SaveStore();
                RenderSettings();
            });

            // 5. Appearance & Position
            y = AddSettingHeader("Appearance & Edge", y, cw);
            y = AddSettingButton("Theme: " + store.themeMode.ToUpperInvariant(), y, cw, CardBg, () =>
            {
                store.themeMode = store.themeMode == "dark" ? "light" : (store.themeMode == "light" ? "system" : "dark");
                SaveStore();
                RenderCurrentView();
            });
            y = AddSettingButton("Edge: " + store.dockEdge.ToUpperInvariant(), y, cw, CardBg, () =>
            {
                string next = store.dockEdge == "left" ? "right" : (store.dockEdge == "right" ? "top" : (store.dockEdge == "top" ? "bottom" : "left"));
                SetDockEdge(next);
                RenderSettings();
            });
            y = AddSettingButton("TopMost: " + (store.alwaysOnTop ? "ON" : "OFF"), y, cw, CardBg, () =>
            {
                store.alwaysOnTop = !store.alwaysOnTop;
                this.TopMost = store.alwaysOnTop;
                SaveStore();
                RenderSettings();
            });

            // 6. Storage
            y = AddSettingHeader("Storage", y, cw);
            long totalBytes = store.items.Sum(i => i.byteSize);
            y = AddSettingText(store.items.Count + " items · " + FormatBytes(totalBytes), y, cw);
            y = AddSettingButton("Clear Unpinned", y, cw, Color.FromArgb(185, 28, 28), () =>
            {
                if (MessageBox.Show("Clear all unpinned items? Pinned items are kept.", "Confirm Clear", MessageBoxButtons.YesNo, MessageBoxIcon.Warning) == DialogResult.Yes)
                {
                    store.items = store.items.Where(i => i.isPinned).ToList();
                    SaveStore();
                    RenderSettings();
                }
            });

            // 7. App Updates
            y = AddSettingHeader("App Updates", y, cw);
            y = AddSettingButton("Updates (v" + APP_VERSION + ")", y, cw, AccentBlue, () => { activeSubView = "updates"; RenderCurrentView(); });

            // 8. About
            y = AddSettingHeader("About", y, cw);
            y = AddSettingText("Print Hub Companion\nv" + APP_VERSION + " · Local-First", y, cw);

            scrollContentPanel.Height = Math.Max(viewportPanel.Height, y + S(10));
            maxScrollOffset = Math.Max(0, scrollContentPanel.Height - viewportPanel.Height);
            scrollOffset = Math.Min(scrollOffset, maxScrollOffset);
            scrollContentPanel.Top = -scrollOffset;
            UpdateScrollArrows();
        }

        private int AddSettingHeader(string text, int y, int cw)
        {
            var lbl = new Label { Bounds = new Rectangle(S(5), y + S(4), cw, S(14)), Text = text.ToUpperInvariant(), Font = new Font("Segoe UI", 6.3f, FontStyle.Bold), ForeColor = AccentBlueLight };
            scrollContentPanel.Controls.Add(lbl);
            return y + S(20);
        }

        private int AddSettingText(string text, int y, int cw)
        {
            var lbl = new Label { Bounds = new Rectangle(S(5), y, cw, S(24)), Text = text, Font = new Font("Segoe UI", 6.8f), ForeColor = ScreenMuted };
            scrollContentPanel.Controls.Add(lbl);
            return y + S(24);
        }

        private int AddSettingButton(string text, int y, int cw, Color bg, Action onClick)
        {
            var btn = MakeMiniBtn(text, S(5), y, cw, S(22), bg, bg == CardBg ? ScreenText : Color.White);
            btn.Click += (s, e) => onClick();
            scrollContentPanel.Controls.Add(btn);
            return y + S(26);
        }

        private void TriggerManualAdd()
        {
            if (activeSection == "copy")
            {
                activeSubView = "addtext";
                RenderCurrentView();
            }
            else if (activeSection == "images")
            {
                using (var dlg = new OpenFileDialog { Multiselect = true, Filter = "Images|*.png;*.jpg;*.jpeg;*.webp;*.bmp;*.gif" })
                {
                    if (dlg.ShowDialog() == DialogResult.OK)
                    {
                        foreach (var f in dlg.FileNames) ImportImageFile(f, "Manual Add");
                        RenderCurrentView();
                        ShowToast("Image added");
                    }
                }
            }
            else if (activeSection == "files")
            {
                using (var dlg = new OpenFileDialog { Multiselect = true, Filter = "All Files|*.*" })
                {
                    if (dlg.ShowDialog() == DialogResult.OK)
                    {
                        foreach (var f in dlg.FileNames) ImportGenericFile(f, "Manual Add");
                        RenderCurrentView();
                        ShowToast("File added");
                    }
                }
            }
            else if (activeSection == "pinned")
            {
                ShowToast("Pin items from Copy/Images");
            }
        }

        private void OpenExternalNotepadImport()
        {
            try
            {
                string tmp = Path.Combine(Path.GetTempPath(), "printhub-note-" + Guid.NewGuid().ToString("N").Substring(0, 6) + ".txt");
                File.WriteAllText(tmp, "", Encoding.UTF8);
                var proc = Process.Start("notepad.exe", tmp);
                if (proc != null)
                {
                    Task.Run(() =>
                    {
                        proc.WaitForExit();
                        if (File.Exists(tmp))
                        {
                            string content = File.ReadAllText(tmp, Encoding.UTF8);
                            try { File.Delete(tmp); } catch { }
                            if (!string.IsNullOrWhiteSpace(content) && !this.IsDisposed)
                            {
                                this.BeginInvoke((Action)(() =>
                                {
                                    AddTextItem(content, "Notepad");
                                    activeSubView = "";
                                    RenderCurrentView();
                                    ShowToast("Imported from Notepad");
                                }));
                            }
                        }
                    });
                }
            }
            catch { ShowToast("Could not open Notepad"); }
        }

        private void HandleClipboardChanged()
        {
            if (!vault.unlocked || !store.consentGranted || !store.monitoringEnabled) return;
            string srcApp = GetForegroundProcessName();
            if (ExcludedProcesses.Contains(srcApp)) return;

            try
            {
                if (Clipboard.ContainsImage())
                {
                    using (var img = Clipboard.GetImage())
                    {
                        if (img != null) ImportClipboardImage(img, srcApp);
                    }
                }
                else if (Clipboard.ContainsFileDropList())
                {
                    var files = Clipboard.GetFileDropList();
                    foreach (string f in files)
                    {
                        if (!File.Exists(f)) continue;
                        string ext = Path.GetExtension(f).ToLowerInvariant();
                        if (ext == ".png" || ext == ".jpg" || ext == ".jpeg" || ext == ".webp" || ext == ".bmp" || ext == ".gif")
                            ImportImageFile(f, srcApp);
                        else
                            ImportGenericFile(f, srcApp);
                    }
                }
                else if (Clipboard.ContainsText())
                {
                    string txt = Clipboard.GetText(TextDataFormat.UnicodeText);
                    if (!string.IsNullOrWhiteSpace(txt)) AddTextItem(txt, srcApp);
                }
                if (activeSection != "settings" && string.IsNullOrEmpty(activeSubView)) RenderItems();
            }
            catch { }
        }

        private void AddTextItem(string txt, string srcApp)
        {
            if (Encoding.UTF8.GetByteCount(txt) > MAX_TEXT_BYTES) return;
            foreach (var rx in SensitiveRegexes) if (rx.IsMatch(txt)) return;

            string hash = Sha256Hex(Encoding.UTF8.GetBytes("text:" + txt));
            if (hash == ignoreNextHash || hash == lastCapturedHash) { ignoreNextHash = null; return; }
            lastCapturedHash = hash;

            var existing = store.items.FirstOrDefault(x => x.contentHash == hash);
            if (existing != null) { store.items.Remove(existing); store.items.Insert(0, existing); SaveStore(); return; }

            string clean = txt.Replace("\r\n", " ").Replace("\n", " ").Trim();
            store.items.Insert(0, new ClipboardItem
            {
                id = Guid.NewGuid().ToString(),
                type = "text",
                content = txt,
                preview = clean.Length > 90 ? clean.Substring(0, 90) + "..." : clean,
                byteSize = Encoding.UTF8.GetByteCount(txt),
                contentHash = hash,
                sourceApp = srcApp,
                createdAt = DateTime.UtcNow.ToString("o")
            });
            TrimUnpinned();
            SaveStore();
        }

        private void ImportClipboardImage(Image img, string srcApp)
        {
            using (var ms = new MemoryStream())
            {
                img.Save(ms, ImageFormat.Png);
                byte[] bytes = ms.ToArray();
                if (bytes.Length > MAX_IMAGE_BYTES) return;
                string hash = Sha256Hex(bytes);
                if (hash == ignoreNextHash || hash == lastCapturedHash) { ignoreNextHash = null; return; }
                lastCapturedHash = hash;

                string id = Guid.NewGuid().ToString();
                string imgPath = Path.Combine(imagesDir, id + ".png");
                string thumbPath = Path.Combine(thumbsDir, id + ".png");
                File.WriteAllBytes(imgPath, bytes);
                CreateThumbnail(img, thumbPath);

                store.items.Insert(0, new ClipboardItem
                {
                    id = id,
                    type = "image",
                    imagePath = imgPath,
                    thumbnailPath = thumbPath,
                    fileName = "Clipboard_" + DateTime.Now.ToString("HHmmss") + ".png",
                    fileExt = ".png",
                    width = img.Width,
                    height = img.Height,
                    byteSize = bytes.Length,
                    contentHash = hash,
                    sourceApp = srcApp,
                    createdAt = DateTime.UtcNow.ToString("o")
                });
                TrimUnpinned();
                SaveStore();
            }
        }

        private void ImportImageFile(string path, string srcApp)
        {
            try
            {
                var fi = new FileInfo(path);
                if (!fi.Exists || fi.Length > MAX_IMAGE_BYTES) return;
                byte[] bytes = File.ReadAllBytes(path);
                string hash = Sha256Hex(bytes);
                string id = Guid.NewGuid().ToString();
                string ext = Path.GetExtension(path);
                string destImg = Path.Combine(imagesDir, id + ext);
                string thumbPath = Path.Combine(thumbsDir, id + ".png");
                File.Copy(path, destImg, true);
                int w = 0, h = 0;
                using (var img = Image.FromFile(destImg)) { w = img.Width; h = img.Height; CreateThumbnail(img, thumbPath); }

                store.items.Insert(0, new ClipboardItem
                {
                    id = id,
                    type = "image",
                    imagePath = destImg,
                    thumbnailPath = thumbPath,
                    fileName = fi.Name,
                    fileExt = ext,
                    width = w,
                    height = h,
                    byteSize = fi.Length,
                    contentHash = hash,
                    sourceApp = srcApp,
                    createdAt = DateTime.UtcNow.ToString("o")
                });
                TrimUnpinned();
                SaveStore();
            }
            catch { }
        }

        private void ImportGenericFile(string path, string srcApp)
        {
            try
            {
                var fi = new FileInfo(path);
                if (!fi.Exists || fi.Length > 50 * 1024 * 1024) return;
                string id = Guid.NewGuid().ToString();
                string dest = Path.Combine(filesDir, id + "_" + fi.Name);
                File.Copy(path, dest, true);

                store.items.Insert(0, new ClipboardItem
                {
                    id = id,
                    type = "file",
                    filePath = dest,
                    fileName = fi.Name,
                    fileExt = fi.Extension,
                    byteSize = fi.Length,
                    contentHash = Sha256Hex(Encoding.UTF8.GetBytes(fi.FullName + fi.Length)),
                    sourceApp = srcApp,
                    createdAt = DateTime.UtcNow.ToString("o")
                });
                TrimUnpinned();
                SaveStore();
            }
            catch { }
        }

        private void CreateThumbnail(Image src, string outPath)
        {
            int max = 220;
            float ratio = Math.Min((float)max / src.Width, (float)max / src.Height);
            int tw = Math.Max(1, (int)(src.Width * ratio));
            int th = Math.Max(1, (int)(src.Height * ratio));
            using (var bmp = new Bitmap(tw, th))
            using (var g = Graphics.FromImage(bmp))
            {
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.DrawImage(src, 0, 0, tw, th);
                bmp.Save(outPath, ImageFormat.Png);
            }
        }

        private void TrimUnpinned()
        {
            var pinned = store.items.Where(x => x.isPinned).ToList();
            var unpinned = store.items.Where(x => !x.isPinned).Take(MAX_UNPINNED_ITEMS).ToList();
            store.items = pinned.Concat(unpinned).OrderByDescending(x => x.createdAt).ToList();
        }

        private void CopyItemToClipboard(ClipboardItem item)
        {
            try
            {
                ignoreNextHash = item.contentHash;
                if (item.type == "text" && !string.IsNullOrEmpty(item.content))
                {
                    Clipboard.SetText(item.content, TextDataFormat.UnicodeText);
                }
                else if (item.type == "image" && !string.IsNullOrEmpty(item.imagePath) && File.Exists(item.imagePath))
                {
                    using (var fs = File.OpenRead(item.imagePath))
                    using (var img = Image.FromStream(fs))
                    {
                        Clipboard.SetImage(new Bitmap(img));
                    }
                }
                else if (item.type == "file" && !string.IsNullOrEmpty(item.filePath) && File.Exists(item.filePath))
                {
                    var sc = new System.Collections.Specialized.StringCollection();
                    sc.Add(item.filePath);
                    Clipboard.SetFileDropList(sc);
                }
                ShowToast("Copied");
            }
            catch { }
        }

        private void TogglePin(ClipboardItem item)
        {
            item.isPinned = !item.isPinned;
            item.pinnedAt = item.isPinned ? DateTime.UtcNow.ToString("o") : null;
            SaveStore();
            if (string.IsNullOrEmpty(activeSubView)) RenderItems();
        }

        private void DeleteItem(ClipboardItem item)
        {
            store.items.Remove(item);
            try { if (!string.IsNullOrEmpty(item.imagePath) && File.Exists(item.imagePath)) File.Delete(item.imagePath); } catch { }
            try { if (!string.IsNullOrEmpty(item.thumbnailPath) && File.Exists(item.thumbnailPath)) File.Delete(item.thumbnailPath); } catch { }
            try { if (!string.IsNullOrEmpty(item.filePath) && File.Exists(item.filePath)) File.Delete(item.filePath); } catch { }
            SaveStore();
            if (string.IsNullOrEmpty(activeSubView)) RenderItems();
        }

        private void OnWidgetDragEnter(object sender, DragEventArgs e)
        {
            if (e.Data.GetDataPresent(DataFormats.FileDrop) || e.Data.GetDataPresent(DataFormats.UnicodeText) || e.Data.GetDataPresent(DataFormats.Bitmap))
                e.Effect = DragDropEffects.Copy;
        }

        private void OnWidgetDragDrop(object sender, DragEventArgs e)
        {
            if (!vault.unlocked) return;
            if (e.Data.GetDataPresent(DataFormats.FileDrop))
            {
                var files = (string[])e.Data.GetData(DataFormats.FileDrop);
                foreach (string f in files)
                {
                    string ext = Path.GetExtension(f).ToLowerInvariant();
                    if (ext == ".png" || ext == ".jpg" || ext == ".jpeg" || ext == ".webp" || ext == ".bmp" || ext == ".gif")
                        ImportImageFile(f, "Drag & Drop");
                    else
                        ImportGenericFile(f, "Drag & Drop");
                }
                ShowToast("Imported");
            }
            else if (e.Data.GetDataPresent(DataFormats.UnicodeText))
            {
                string t = (string)e.Data.GetData(DataFormats.UnicodeText);
                if (!string.IsNullOrWhiteSpace(t)) { AddTextItem(t, "Drag & Drop"); ShowToast("Text imported"); }
            }
            if (string.IsNullOrEmpty(activeSubView) && activeSection != "settings") RenderItems();
        }

        private async Task<string> LoginAsync(string email, string password)
        {
            try
            {
                var payload = json.Serialize(new Dictionary<string, object> {
                    { "email", email },
                    { "password", password },
                    { "deviceId", store.deviceId },
                    { "deviceName", Environment.MachineName },
                    { "platform", "Windows" }
                });
                var resp = await PostJsonAsync(store.serverUrl.TrimEnd('/') + "/api/companion/login", payload, null);
                var dict = json.Deserialize<Dictionary<string, object>>(resp);
                if (dict == null || !dict.ContainsKey("ok") || !(bool)dict["ok"])
                    return dict != null && dict.ContainsKey("error") ? Convert.ToString(dict["error"]) : "Login failed.";

                vault.accessToken = Convert.ToString(dict["accessToken"]);
                vault.refreshToken = Convert.ToString(dict["refreshToken"]);
                vault.userEmail = email;
                vault.planTier = dict.ContainsKey("planTier") ? Convert.ToString(dict["planTier"]) : "starter";
                vault.membershipStatus = dict.ContainsKey("membershipStatus") ? Convert.ToString(dict["membershipStatus"]) : "active";
                vault.unlocked = dict.ContainsKey("unlocked") && (bool)dict["unlocked"];
                vault.reason = dict.ContainsKey("reason") ? Convert.ToString(dict["reason"]) : "Active";
                vault.activeDevices = dict.ContainsKey("activeDevices") ? Convert.ToInt32(dict["activeDevices"]) : 1;
                vault.maxDevices = dict.ContainsKey("maxDevices") ? Convert.ToInt32(dict["maxDevices"]) : 2;
                vault.lastVerifiedAt = DateTime.UtcNow.ToString("o");
                SaveVault();
                return null;
            }
            catch (Exception ex) { return ex.Message; }
        }

        private async Task VerifyOrRefreshLicenseAsync()
        {
            if (string.IsNullOrEmpty(vault.accessToken) && string.IsNullOrEmpty(vault.refreshToken)) return;
            try
            {
                var payload = json.Serialize(new Dictionary<string, object> { { "deviceId", store.deviceId } });
                var resp = await PostJsonAsync(store.serverUrl.TrimEnd('/') + "/api/companion/verify", payload, vault.accessToken);
                var dict = json.Deserialize<Dictionary<string, object>>(resp);
                if (dict != null && dict.ContainsKey("unlocked"))
                {
                    vault.unlocked = (bool)dict["unlocked"];
                    if (dict.ContainsKey("planTier")) vault.planTier = Convert.ToString(dict["planTier"]);
                    if (dict.ContainsKey("membershipStatus")) vault.membershipStatus = Convert.ToString(dict["membershipStatus"]);
                    if (dict.ContainsKey("reason")) vault.reason = Convert.ToString(dict["reason"]);
                    if (dict.ContainsKey("activeDevices")) vault.activeDevices = Convert.ToInt32(dict["activeDevices"]);
                    if (dict.ContainsKey("maxDevices")) vault.maxDevices = Convert.ToInt32(dict["maxDevices"]);
                    vault.lastVerifiedAt = DateTime.UtcNow.ToString("o");
                    SaveVault();
                }
            }
            catch { }
        }

        private async Task CheckForUpdatesAsync()
        {
            updateStatusText = "Checking " + store.serverUrl + "...";
            availableDownloadUrl = "";
            downloadedInstallerPath = "";
            try
            {
                using (var wc = new WebClient())
                {
                    wc.Encoding = Encoding.UTF8;
                    string raw = await wc.DownloadStringTaskAsync(store.serverUrl.TrimEnd('/') + "/api/companion/release");
                    var dict = json.Deserialize<Dictionary<string, object>>(raw);
                    string latest = dict.ContainsKey("latestVersion") ? Convert.ToString(dict["latestVersion"]) : APP_VERSION;
                    string dlPath = dict.ContainsKey("downloadPath") ? Convert.ToString(dict["downloadPath"]) : "";
                    availableSha256 = dict.ContainsKey("sha256") ? Convert.ToString(dict["sha256"]) : "";
                    availableVersion = latest;
                    if (string.Compare(latest, APP_VERSION, StringComparison.OrdinalIgnoreCase) > 0 && !string.IsNullOrEmpty(dlPath))
                    {
                        availableDownloadUrl = dlPath.StartsWith("http") ? dlPath : (store.serverUrl.TrimEnd('/') + dlPath);
                        updateStatusText = "Update available: v" + latest + "\nReady to download.";
                    }
                    else
                    {
                        updateStatusText = "You are on the latest version (v" + APP_VERSION + ").";
                    }
                }
            }
            catch (Exception ex)
            {
                updateStatusText = "Update check failed:\n" + ex.Message;
            }
        }

        private async Task DownloadAndVerifyUpdateAsync()
        {
            if (string.IsNullOrEmpty(availableDownloadUrl)) return;
            if (!availableDownloadUrl.StartsWith("https://", StringComparison.OrdinalIgnoreCase) &&
                !availableDownloadUrl.StartsWith("http://localhost", StringComparison.OrdinalIgnoreCase) &&
                !availableDownloadUrl.StartsWith("http://127.0.0.1", StringComparison.OrdinalIgnoreCase))
            {
                updateStatusText = "Blocked untrusted non-HTTPS update URL.";
                return;
            }
            isDownloadingUpdate = true;
            downloadProgress = 5;
            updateStatusText = "Downloading v" + availableVersion + "...";
            try
            {
                string tmpExe = Path.Combine(Path.GetTempPath(), "PrintHub-Companion-Setup-" + availableVersion + ".exe");
                using (var wc = new WebClient())
                {
                    wc.DownloadProgressChanged += (s, e) => { downloadProgress = e.ProgressPercentage; };
                    await wc.DownloadFileTaskAsync(new Uri(availableDownloadUrl), tmpExe);
                }
                if (!string.IsNullOrEmpty(availableSha256))
                {
                    string actual = Sha256Hex(File.ReadAllBytes(tmpExe));
                    if (!string.Equals(actual, availableSha256, StringComparison.OrdinalIgnoreCase))
                    {
                        File.Delete(tmpExe);
                        updateStatusText = "Integrity check failed (SHA-256 mismatch).";
                        isDownloadingUpdate = false;
                        return;
                    }
                }
                downloadedInstallerPath = tmpExe;
                downloadProgress = 100;
                updateStatusText = "Verified v" + availableVersion + ".\nClick Restart & Install.";
            }
            catch (Exception ex)
            {
                updateStatusText = "Download failed: " + ex.Message;
            }
            isDownloadingUpdate = false;
        }

        private async Task<string> PostJsonAsync(string url, string body, string bearer)
        {
            using (var wc = new WebClient())
            {
                wc.Encoding = Encoding.UTF8;
                wc.Headers[HttpRequestHeader.ContentType] = "application/json";
                if (!string.IsNullOrEmpty(bearer)) wc.Headers[HttpRequestHeader.Authorization] = "Bearer " + bearer;
                return await wc.UploadStringTaskAsync(url, "POST", body);
            }
        }

        private void StartHealthServer()
        {
            try
            {
                healthListener = new HttpListener();
                healthListener.Prefixes.Add("http://127.0.0.1:" + HEALTH_PORT + "/");
                healthListener.Start();
                Task.Run(async () =>
                {
                    while (healthListener.IsListening)
                    {
                        try
                        {
                            var ctx = await healthListener.GetContextAsync();
                            string resp = json.Serialize(new Dictionary<string, object> {
                                { "ok", true },
                                { "app", "Print Hub Clipboard Companion" },
                                { "version", APP_VERSION },
                                { "unlocked", vault.unlocked },
                                { "monitoring", store.monitoringEnabled },
                                { "dockEdge", store.dockEdge },
                                { "section", activeSection },
                                { "theme", EffectiveDarkScreen ? "dark" : "light" }
                            });
                            byte[] buf = Encoding.UTF8.GetBytes(resp);
                            ctx.Response.ContentType = "application/json";
                            ctx.Response.Headers.Add("Access-Control-Allow-Origin", "*");
                            ctx.Response.OutputStream.Write(buf, 0, buf.Length);
                            ctx.Response.Close();
                        }
                        catch { break; }
                    }
                });
            }
            catch { }
        }

        private string GetForegroundProcessName()
        {
            try
            {
                IntPtr hwnd = NativeMethods.GetForegroundWindow();
                uint pid;
                NativeMethods.GetWindowThreadProcessId(hwnd, out pid);
                return Process.GetProcessById((int)pid).ProcessName;
            }
            catch { return "Windows"; }
        }

        private static string Sha256Hex(byte[] data)
        {
            using (var sha = SHA256.Create())
            {
                byte[] hash = sha.ComputeHash(data);
                var sb = new StringBuilder(hash.Length * 2);
                foreach (byte b in hash) sb.Append(b.ToString("x2"));
                return sb.ToString();
            }
        }

        private static string FormatBytes(long bytes)
        {
            if (bytes < 1024) return bytes + " B";
            if (bytes < 1024 * 1024) return (bytes / 1024.0).ToString("0.0") + " KB";
            return (bytes / (1024.0 * 1024.0)).ToString("0.0") + " MB";
        }

        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new CompanionForm());
        }
    }
}
