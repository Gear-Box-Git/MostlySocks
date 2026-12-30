//go:build windows

// The Windows app: the one-file download in a window of its own, drawn by the WebView2 that comes with Windows.
// It opens no ports and asks for nothing from the internet. Built by scripts/build-windows.mjs.
package main

import (
	"bytes"
	_ "embed"
	"net/url"
	"os"
	"path/filepath"

	"github.com/jchv/go-webview2"
	"github.com/jchv/go-webview2/webviewloader"
	"golang.org/x/sys/windows"
)

//go:embed game.html
var game []byte

const title = "Mostly Socks"

func main() {
	local, err := os.UserCacheDir() // %LocalAppData%
	if err != nil {
		stop("Windows did not say where to keep the save.\n\n" + err.Error())
	}
	home := filepath.Join(local, title)
	// The page always sits at the same address, so a save carries over when the app is moved or updated.
	page := filepath.Join(home, "game.html")
	if err := put(page); err != nil {
		stop("The game could not be unpacked to\n" + page + "\n\n" + err.Error())
	}
	address := (&url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(page)}).String()

	if v, err := webviewloader.GetInstalledVersion(); err != nil || v == "" {
		browser(address)
		return
	}
	w := webview2.NewWithOptions(webview2.WebViewOptions{
		DataPath:      filepath.Join(home, "save"),
		AutoFocus:     true,
		WindowOptions: webview2.WindowOptions{Title: title, Width: 1180, Height: 820, IconId: 1, Center: true},
	})
	if w == nil {
		browser(address)
		return
	}
	defer w.Destroy()
	w.SetSize(360, 480, webview2.HintMin)
	w.Navigate(address)
	w.Run()
}

// put writes the page unless this very version is there already, so a second window does not disturb the first.
func put(page string) error {
	if old, err := os.ReadFile(page); err == nil && bytes.Equal(old, game) {
		return nil
	}
	if err := os.MkdirAll(filepath.Dir(page), 0o700); err != nil {
		return err
	}
	return os.WriteFile(page, game, 0o600)
}

// browser opens the page in the usual browser, for a Windows without WebView2.
func browser(address string) {
	if err := windows.ShellExecute(0, text("open"), text(address), nil, nil, windows.SW_SHOWNORMAL); err != nil {
		stop("No way to show the game was found on this computer.\n\n" + err.Error())
	}
}

func stop(why string) {
	_, _ = windows.MessageBox(0, text(why), text(title), windows.MB_ICONERROR)
	os.Exit(1)
}

func text(s string) *uint16 { p, _ := windows.UTF16PtrFromString(s); return p }
