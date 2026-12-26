# Firewall

Rethink decides what each app on the display may connect to. It needs no root.

1. On the display: Settings > Firewall > Open. Read its welcome pages, then tap Start.
2. Android asks to set up a VPN connection. Rethink uses this to see the display's traffic, and it stays on the display. Tap OK.
3. Open Apps in Rethink, pick an app and block it.

**Keep these allowed**, or the screens go blank: *Termux* (weather, stocks, sports, calendar and nightly updates) and *Webview Kiosk* (the screens).
Safe to block: anything you don't use.

Android allows one VPN at a time, so Rethink can't run beside another VPN app. To keep it on after a restart, turn on Always-on VPN for Rethink in Android's Settings > Network & internet > VPN.
