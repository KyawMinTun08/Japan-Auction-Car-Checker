"""Android app download -> v1.08 (SSB, 2027-01-02).

Runtime patch in the same style as payment_methods_patch.py: imported by
phase1_production_launcher.py before legacy_bot.main() registers handlers.
legacy_bot.py is not edited (457 KB; GitHub MCP cannot handle it).

The bot serves the APK from this repo's GitHub Pages downloads/ folder
(existing mechanism). SSB uploads the signed v1.08 APK as
downloads/JACC-Android-v1.08.apk; this patch points /app and the start
button at it and fixes the stale "version 1.02" text in app_link.
"""
from __future__ import annotations

import logging

import queue_launcher as _queue

logger = logging.getLogger("jacc-app-download-patch")

_legacy = _queue._legacy

ANDROID_APP_VERSION = "1.08"
ANDROID_APP_URL = (
    "https://kyawmintun08.github.io/Japan-Auction-Car-Checker/"
    "downloads/JACC-Android-v1.08.apk"
)

_legacy.ANDROID_APP_VERSION = ANDROID_APP_VERSION
_legacy.ANDROID_APP_URL = ANDROID_APP_URL


async def app_link(update, context):
    InlineKeyboardButton = _legacy.InlineKeyboardButton
    InlineKeyboardMarkup = _legacy.InlineKeyboardMarkup
    await update.message.reply_text(
        "📱 *Japan Auction Car Checker — App Download*\n\n"
        "🤖 *Android*\n"
        "Professional JACC logo ပါသော Android app version အသစ်ကို ဒီနေရာမှာ download လုပ်နိုင်ပါတယ်။\n\n"
        f"{ANDROID_APP_URL}\n\n"
        f"Download ပြီး install/update လုပ်ပါ။ ဖုန်းထဲမှာ version {ANDROID_APP_VERSION} ဖြစ်ကြောင်း စစ်ဆေးပါ။\n\n"
        "🍎 *iPhone (iOS)*\n"
        "iOS မှာ App Store ကနေချည်း app install ခွင့်ပြုထားလို့ (Apple ရဲ့ security rule) "
        "Android လိုမျိုး file ဒေါင်းလုဒ်ဆွဲပြီး install လုပ်လို့ မရပါဘူး — ဒါပေမယ့် Safari ကနေ "
        "\"Add to Home Screen\" လုပ်ရင် App တစ်ခုလိုပဲ Home Screen ပေါ်မှာ icon ပေါ်လာပြီး "
        "browser bar မပါဘဲ full-screen ဖွင့်ပေးပါတယ်:\n\n"
        "1️⃣ *Safari* ကို ဖွင့်ပြီး အောက်က button ကနေ website ကိုသွားပါ (Chrome စတာတွေက iOS မှာ မရပါ)\n"
        "2️⃣ အောက်ခြေ/အပေါ်ခြေက *Share* (⬆️ box ပုံ) ကို နှိပ်ပါ\n"
        "3️⃣ *\"Add to Home Screen\"* ကို ရွေးပါ\n"
        "4️⃣ *\"Add\"* နှိပ်ပါ — Home Screen ပေါ်မှာ JACC icon ပေါ်လာပါလိမ့်မယ်",
        parse_mode="Markdown",
        reply_markup=InlineKeyboardMarkup([
            [InlineKeyboardButton(
                f"📥 Download Android App v{ANDROID_APP_VERSION}",
                url=ANDROID_APP_URL)],
            [InlineKeyboardButton(
                "🍎 iPhone: Open Website (Safari)",
                url="https://kyawmintun08.github.io/Japan-Auction-Car-Checker/")],
        ]))


_legacy.app_link = app_link
logger.info("Android app download patched to v%s", ANDROID_APP_VERSION)
