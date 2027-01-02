"""AYA Pay + CB Bank Current Special payment methods (SSB, 2027-01-02).

Runtime patch in the same style as guide_patch.py / device_reset_patch.py:
imported by phase1_production_launcher.py BEFORE guide_patch (so guide's
button_callback wrapper delegates into this one) and before legacy_bot.main()
registers handlers / mounts the website payment services. legacy_bot.py is
not edited (457 KB; GitHub MCP cannot handle it).

What it adds:
- Two entries in legacy PAYMENT_METHOD_INFO: "aya" (AYA Pay) and
  "cbspecial" (CB Bank Current Special). Account numbers live here exactly
  like the existing KPay/Wave numbers live in legacy_bot.py — receiving
  accounts shown to logged-in members / bot users only. QR images are NOT
  in the repo: they use the existing Sheet/Telegram file_id mechanism, set
  by admin via /setqr (buttons for the new methods added below).
- build_paymethod_keyboard: 5 methods for /newmember + /renew.
- setqr_cmd: admin QR setup lists all 5 methods; button_callback accepts
  setqr_aya_* / setqr_cbspecial_* (legacy hardcodes kpay/wave/cb).
- gemini_read_slip wrapper: if the legacy OCR prompt returns TYPE
  Other/UNKNOWN, a second Gemini pass recognises AYA Pay slips (red) and
  CB Bank special-account transfer slips, returning TYPE AYA / CB with the
  same field names. Existing Wave/KPay/CB results pass through untouched.
"""
from __future__ import annotations

import logging

import queue_launcher as _queue

logger = logging.getLogger("jacc-payment-methods-patch")

_legacy = _queue._legacy
_original_button_callback = _legacy.button_callback
_original_gemini_read_slip = _legacy.gemini_read_slip

NEW_METHODS = {
    "aya": {
        "label": "🔴 AYA Pay",
        "name": "AYA Pay",
        "number": "09973625985",
        "owner": "KYAW MIN HTUN",
    },
    "cbspecial": {
        "label": "🏦 CB Bank Special",
        "name": "CB Bank Current Special",
        "number": "0129-1001-0000-1384",
        "owner": "U Kyaw Min Tun",
    },
}
_legacy.PAYMENT_METHOD_INFO.update(NEW_METHODS)


def build_paymethod_keyboard(user_id: int):
    InlineKeyboardButton = _legacy.InlineKeyboardButton
    InlineKeyboardMarkup = _legacy.InlineKeyboardMarkup
    return InlineKeyboardMarkup([
        [InlineKeyboardButton("🔵 KPay", callback_data=f"paymethod_kpay_{user_id}"),
         InlineKeyboardButton("🟣 Wave", callback_data=f"paymethod_wave_{user_id}"),
         InlineKeyboardButton("🟢 CB Bank", callback_data=f"paymethod_cb_{user_id}")],
        [InlineKeyboardButton("🔴 AYA Pay", callback_data=f"paymethod_aya_{user_id}"),
         InlineKeyboardButton("🏦 CB Special", callback_data=f"paymethod_cbspecial_{user_id}")],
        [InlineKeyboardButton("❌ Cancel", callback_data=f"pkg_cancel_{user_id}")],
    ])


_legacy.build_paymethod_keyboard = build_paymethod_keyboard


async def setqr_cmd(update, context):
    user_id = update.effective_user.id
    if user_id not in _legacy.ADMIN_IDS:
        await update.message.reply_text("❌ Admin သာ သုံးနိုင်တယ်")
        return
    status_lines = []
    for method, info in _legacy.PAYMENT_METHOD_INFO.items():
        file_id = await _legacy.get_payment_qr(method)
        mark = "✅" if file_id else "⚪"
        status_lines.append(f"{mark} {info['label']}")
    InlineKeyboardButton = _legacy.InlineKeyboardButton
    InlineKeyboardMarkup = _legacy.InlineKeyboardMarkup
    kb = InlineKeyboardMarkup([
        [InlineKeyboardButton("🔵 KPay", callback_data=f"setqr_kpay_{user_id}"),
         InlineKeyboardButton("🟣 Wave", callback_data=f"setqr_wave_{user_id}"),
         InlineKeyboardButton("🟢 CB Bank", callback_data=f"setqr_cb_{user_id}")],
        [InlineKeyboardButton("🔴 AYA Pay", callback_data=f"setqr_aya_{user_id}"),
         InlineKeyboardButton("🏦 CB Special", callback_data=f"setqr_cbspecial_{user_id}")],
        [InlineKeyboardButton("❌ Cancel", callback_data=f"setqr_cancel_{user_id}")],
    ])
    await update.message.reply_text(
        "💳 *Payment QR Setup*\n\n"
        "လက်ရှိ အခြေအနေ:\n"
        + "\n".join(status_lines)
        + "\n\nဘယ် method အတွက် QR ထည့်/ပြောင်းမလဲ? 👇",
        parse_mode='Markdown',
        reply_markup=kb)


_legacy.setqr_cmd = setqr_cmd


async def button_callback(update, context):
    query = getattr(update, "callback_query", None)
    data = str(getattr(query, "data", "") or "")
    if data.startswith(("setqr_aya_", "setqr_cbspecial_")):
        parts = data.split("_", 2)
        action, user_id = parts[1], int(parts[2])
        if query.from_user.id != user_id or user_id not in _legacy.ADMIN_IDS:
            await query.answer("❌ Admin only", show_alert=True)
            return
        _legacy.pending_setqr[user_id] = action
        info = _legacy.PAYMENT_METHOD_INFO.get(action, {})
        await query.edit_message_text(
            f"✅ *{info.get('label','')}* ရွေးပြီ\n\n"
            f"📤 {info.get('label','')} QR ပုံကို ဒီနေရာမှာ ပို့ပါ\n\n"
            "(file ID auto-save ဖြစ်မယ်)",
            parse_mode='Markdown')
        return
    return await _original_button_callback(update, context)


_legacy.button_callback = button_callback

_AYA_CB_PROMPT = """Identify this Myanmar payment slip. It may be an AYA Pay slip or a CB Bank account-transfer slip that an earlier reader could not classify.

HOW TO IDENTIFY:
- AYA Pay slip = RED background / AYA Pay logo (white or red "P" mark), "AYA PAY" text
    * Shows transaction/reference number, date/time, amount, receiver name/phone
- CB Bank transfer slip = CB Bank / CBPay branding, bank account numbers (may show "Current Account" / special account), reference number, amount

Extract these fields:
TYPE: Return exactly one of: AYA, CB, Other. Use AYA for AYA Pay, CB for CB Bank/CB Pay account transfer.
TRANSACTION_NO: full transaction/reference number, all digits including leading zeroes, or UNKNOWN.
AMOUNT: actual payment amount only, positive integer, no commas/Ks, or UNKNOWN if unclear. Do not use captions or other numbers.
DATE: dd/mm/yyyy only, or UNKNOWN.
TIME: HH:MM 24-hour, or UNKNOWN.
TRANSFER_TO: receiver name exactly as shown, or UNKNOWN.
SENDER: sender name if shown, or UNKNOWN.
TO_ACCOUNT_NUMBER: CB only — destination account number preserving hyphens/leading zeroes, else UNKNOWN.
TO_ACCOUNT_NAME: CB only — destination account name, else UNKNOWN.

Return EXACTLY in this format with no extra text:
TYPE:
TRANSACTION_NO:
AMOUNT:
DATE:
TIME:
TRANSFER_TO:
SENDER:
TO_ACCOUNT_NUMBER:
TO_ACCOUNT_NAME:"""


async def _aya_cb_second_pass(file_bytes: bytes) -> dict:
    api_key = getattr(_legacy, "GEMINI_API_KEY", "")
    if not api_key:
        return {}
    try:
        import base64

        import httpx
        img_b64 = base64.b64encode(file_bytes).decode()
        url = (f"https://generativelanguage.googleapis.com/v1beta/models/"
               f"{_legacy.GEMINI_MODEL}:generateContent?key={api_key}")
        payload = {"contents": [{"parts": [
            {"text": _AYA_CB_PROMPT},
            {"inline_data": {"mime_type": "image/jpeg", "data": img_b64}},
        ]}]}
        async with httpx.AsyncClient() as client:
            resp = await client.post(url, json=payload, timeout=60)
        data = resp.json()
        if "candidates" not in data:
            return {}
        text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
        result = {}
        for line in text.split("\n"):
            line = line.strip()
            if ":" in line:
                key, val = line.split(":", 1)
                result[key.strip().upper()] = val.strip()
        return result
    except Exception as e:  # noqa: BLE001 - OCR must never break slip flow
        logger.error(f"AYA/CB slip second pass: {e}")
        return {}


async def gemini_read_slip(file_bytes: bytes) -> dict:
    result = await _original_gemini_read_slip(file_bytes)
    slip_type = str((result or {}).get("TYPE", "")).strip().lower()
    if slip_type in ("wave", "kpay", "cb"):
        return result
    second = await _aya_cb_second_pass(file_bytes)
    if str(second.get("TYPE", "")).strip().upper() in ("AYA", "CB"):
        merged = dict(result or {})
        for key, val in second.items():
            if val and val != "UNKNOWN":
                merged[key] = val
        merged["TYPE"] = second["TYPE"].strip().upper()
        return merged
    return result


_legacy.gemini_read_slip = gemini_read_slip
logger.info("payment_methods_patch loaded: aya + cbspecial methods enabled")
