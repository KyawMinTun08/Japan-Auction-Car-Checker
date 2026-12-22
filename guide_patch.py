"""📖 JACC လမ်းညွှန် — in-bot guidance topics for the production Telegram bot.

Runtime patch in the same style as device_reset_patch.py: imported last by
phase1_production_launcher.py, after queue_launcher and every other patch
module has loaded, before legacy_bot.main() registers handlers.

What it adds (nothing existing is removed, reordered, or renamed):
- /start still shows the existing welcome message unchanged, then one extra
  message whose first/prominent button is "📖 JACC လမ်းညွှန်".
- /help (behind-the-scenes command, deliberately NOT added to the Telegram
  command Menu — SSB asked for it to be visible on entering the bot instead)
  opens the same topic list.
- Nine topic buttons; each topic shows step-by-step Burmese text, a start
  button that opens the existing flow it names, and a back button.

Topic start buttons resolve the live (patched) handler functions from
legacy_bot globals at tap time, so e.g. /mypassword still runs
queue_launcher's version and /mystatus still runs sitecustomize's version.
"""

from __future__ import annotations

from types import SimpleNamespace

import queue_launcher as _queue


_legacy = _queue._legacy
_existing_command_handler = _legacy.CommandHandler
_original_button_callback = _legacy.button_callback

_CALLBACK_PREFIX = "jaccguide:"

# topic key -> (button label, title, body, [(start-button label, legacy fn name)])
_TOPICS: dict[str, tuple[str, str, str, list[tuple[str, str]]]] = {
    "newmember": (
        "🆕 Member အသစ် ဘယ်လိုဝင်ရမလဲ",
        "🆕 Member အသစ် ဝင်နည်း",
        "အဆင့် ၁ — အောက်က \"Member အသစ် စဝင်ရန်\" ခလုတ် နှိပ်ပါ။\n"
        "အဆင့် ၂ — Package ရွေးပါ — 📱 Standard သို့မဟုတ် 💎 Web Premium။\n"
        "အဆင့် ၃ — သက်တမ်း (လ) ရွေးပြီး Bot ပြတဲ့ အကောင့်ကို ငွေလွှဲပါ။\n"
        "အဆင့် ၄ — Slip ပုံကို ဒီ Bot ထဲမှာပဲ ပို့ပါ။\n"
        "အဆင့် ၅ — Admin Approve ပြီးရင် Channel link နဲ့ Password ရပါမယ်။\n\n"
        "⚠️ Member အသစ် payment နဲ့ Renew payment မရောပါနဲ့။ "
        "ရှိပြီးသား Member ဆိုရင် /renew ပဲ သုံးပါ။ "
        "Payment မှားပို့မိပါက refund/repayment စစ်ဆေးမှု ကြာနိုင်ပါတယ်။",
        [("▶️ Member အသစ် စဝင်ရန်", "newmember_cmd"),
         ("📦 Standard နဲ့ Web Premium ဘာကွာလဲ", "topic:packages")],
    ),
    "packages": (
        "📦 Standard နဲ့ Web Premium ဘာကွာလဲ",
        "📦 Standard နဲ့ Web Premium ဘာကွာလဲ",
        "📱 Standard — Telegram Channel ဝင်ပြီး လေလံကားတွေ ကြည့်နိုင်ပါတယ်။ "
        "Web App မပါပါ။\n"
        "• 1 လ — 15,000 ks\n"
        "• 2 လ — 30,000 ks\n"
        "• 3 လ — 40,000 ks\n"
        "• 5 လ — 70,000 ks\n\n"
        "💎 Web Premium — Channel အပြင် Web App ပါ သုံးနိုင်ပါတယ်။ "
        "Password ပေးပါမယ်။\n"
        "• 1 လ — 30,000 ks\n"
        "• 2 လ — 55,000 ks\n"
        "• 3 လ — 80,000 ks\n\n"
        "Channel ပဲ ကြည့်ချင်ရင် Standard၊ Web App ပါ သုံးချင်ရင် "
        "Web Premium ရွေးပါ။",
        [("▶️ Member အသစ် ဝင်ရန်", "newmember_cmd")],
    ),
    "renew": (
        "🔄 Membership သက်တမ်း ဘယ်လိုတိုးရမလဲ",
        "🔄 သက်တမ်းတိုး နည်း",
        "အဆင့် ၁ — အောက်က \"သက်တမ်းတိုး စရန်\" ခလုတ် နှိပ်ပါ။ "
        "လက်ရှိ Status နဲ့ Package ပေါ်လာမယ်၊ အရင်စစ်ပါ။\n"
        "အဆင့် ၂ — တိုးမယ့် Package ရွေးပါ — 📱 Standard သို့မဟုတ် 💎 Web Premium။\n"
        "အဆင့် ၃ — ငွေမလွှဲခင် Member type၊ Package၊ Amount၊ Receiver "
        "မှန်မမှန် စစ်ပါ။\n"
        "အဆင့် ၄ — ငွေလွှဲပြီး Slip ပုံကို ဒီ Bot ထဲမှာပဲ ပို့ပါ။\n"
        "အဆင့် ၅ — Admin အတည်ပြုပြီးရင် သက်တမ်း တိုးပြီးကြောင်း စာ ရပါမယ်။\n\n"
        "⚠️ ဒီ flow က ရှိပြီးသား Member အတွက် Renew/Upgrade payment သီးသန့်ပါ။ "
        "Payment မှားပို့ရင် refund/repayment စစ်ဆေးမှု ကြာနိုင်ပါတယ်။",
        [("▶️ သက်တမ်းတိုး စရန်", "renew_cmd")],
    ),
    "channel": (
        "📣 Channel မတွေ့တော့ရင် / ဝင်မရရင်",
        "📣 Channel မတွေ့တော့ရင်",
        "အဆင့် ၁ — အရင် \"အခြေအနေ စစ်ရန်\" နှိပ်ပြီး Member သက်တမ်း "
        "ကျန်သေးလား စစ်ပါ။\n"
        "အဆင့် ၂ — သက်တမ်း ကျန်သေးရင် \"Channel link အသစ်ယူရန်\" နှိပ်ပါ။ "
        "Link အသစ် ရပါမယ်။\n"
        "အဆင့် ၃ — သက်တမ်း ကုန်နေရင် သက်တမ်းအရင် တိုးပါ (/renew)။ "
        "ပြီးမှ Link အသစ် ယူပါ။\n\n"
        "⚠️ Link အဟောင်း အလုပ်မလုပ်တော့တာ ပုံမှန်ပါ။ "
        "Link ကို တခြားသူ မပေးပါနဲ့။",
        [
            ("▶️ Channel link အသစ်ယူရန်", "channel_cmd"),
            ("▶️ အခြေအနေ စစ်ရန်", "mystatus_cmd"),
        ],
    ),
    "carrequest": (
        "🚙 ကား ဘယ်လိုတောင်းဆိုရမလဲ",
        "🚗 ကားတောင်းဆိုနည်း",
        "အဆင့် ၁ — \"ကားတောင်းဆိုရန်\" ခလုတ် နှိပ်ပါ။\n"
        "အဆင့် ၂ — Bot မေးတာတွေ ဖြေပါ — ကားအမျိုး၊ မော်ဒယ်နှစ်၊ Grade၊ "
        "အရောင်၊ ပို့ရမယ့်မြို့၊ ဘတ်ဂျက်။\n"
        "အဆင့် ၃ — တောင်းဆိုပြီးရင် \"Request အခြေအနေ\" မှာ "
        "အခြေအနေ စစ်နိုင်ပါတယ်။\n\n"
        "⚠️ လေလံဆွဲရင် စရံ အရင် ယူပါတယ်။",
        [
            ("▶️ ကားတောင်းဆိုရန်", "carrequest_cmd"),
            ("▶️ Request အခြေအနေ စစ်ရန်", "mystatus_cmd"),
        ],
    ),
    "upgrade": (
        "⬆️ Premium Package ဘယ်လိုပြောင်းရမလဲ",
        "⬆️ Package ပြောင်းနည်း",
        "အဆင့် ၁ — \"Package ပြောင်းရန်\" ခလုတ် နှိပ်ပါ။\n"
        "အဆင့် ၂ — ပြောင်းချင်တဲ့ Package ရွေးပါ — "
        "📱 Standard မှ 💎 Web Premium သို့။\n"
        "အဆင့် ၃ — ငွေထပ်လွှဲဖို့ လိုရင် Bot က ပြပါမယ်။ "
        "Slip ကို ဒီ Bot ထဲမှာပဲ ပို့ပါ။\n"
        "အဆင့် ၄ — Admin အတည်ပြုပြီးရင် Package အသစ် အသက်ဝင်ပါမယ်။\n\n"
        "⚠️ ငွေမလွှဲခင် Package၊ Amount၊ Receiver မှန်မမှန် စစ်ပါ။",
        [("▶️ Package ပြောင်းရန်", "upgrade_cmd"),
         ("📦 Standard နဲ့ Web Premium ဘာကွာလဲ", "topic:packages")],
    ),
    "webapp": (
        "🌐 Web / App ဘယ်လိုဝင်ရမလဲ",
        "🌐 Web / App သုံးနည်း",
        "Web သုံးချင်ရင် \"Web App link\" နှိပ်ပါ။\n"
        "ဖုန်း App သုံးချင်ရင် \"App Download\" နှိပ်ပါ (Android + iPhone)။\n"
        "ဝင်တဲ့အခါ ကိုယ့် Member Password သုံးပါ။ "
        "မေ့ရင် လမ်းညွှန် ခေါင်းစဉ် ၈ (Password / Promo Code) ကြည့်ပါ။",
        [
            ("▶️ Web App link", "web_link"),
            ("▶️ App Download", "app_link"),
        ],
    ),
    "password": (
        "🔑 Password / 🎁 Promo Code",
        "🔑 Password ပြန်ယူနည်း / 🎁 Promo Code သုံးနည်း",
        "Password မေ့သွားရင် — အောက်က \"Password ပြန်ယူရန်\" ခလုတ် နှိပ်ပါ။ "
        "ကိုယ့် Password ပြန်ရပါမယ်။ Password ကို တခြားသူ မပေးပါနဲ့။\n\n"
        "Promo Code ရှိရင် — \"Promo Code သုံးရန်\" ခလုတ် နှိပ်ပြီး "
        "ရထားတဲ့ Code ကို `/redeem CODE` ပုံစံနဲ့ ရိုက်ထည့်ပါ။",
        [
            ("▶️ Password ပြန်ယူရန်", "mypassword_cmd"),
            ("▶️ Promo Code သုံးရန်", "redeem_cmd"),
        ],
    ),
    "broker": (
        "🧑‍💼 Broker အတွက် လမ်းညွှန်",
        "🧑‍💼 Broker လမ်းညွှန်",
        "အဆင့် ၁ — \"Broker စတင်ရန်\" ခလုတ် နှိပ်ပါ။\n"
        "အဆင့် ၂ — အလုပ်လက်ခံနိုင်ရင် 🟢 Available၊ မအားရင် 🔴 Busy ပြပါ။\n"
        "အဆင့် ၃ — Request ဝင်လာရင် လက်ခံပါ။\n"
        "အဆင့် ၄ — လိုအပ်ရင် Customer ကို Deposit တောင်းပါ။\n"
        "အဆင့် ၅ — ပြီးရင် Session ပိတ်ပါ။",
        [("▶️ Broker စတင်ရန်", "brokerstart_cmd")],
    ),
}

_TOPIC_ORDER = [
    "newmember",
    "packages",
    "renew",
    "channel",
    "carrequest",
    "upgrade",
    "webapp",
    "password",
    "broker",
]


def _topics_keyboard():
    rows = [
        [
            _legacy.InlineKeyboardButton(
                _TOPICS[key][0], callback_data=f"{_CALLBACK_PREFIX}topic:{key}"
            )
        ]
        for key in _TOPIC_ORDER
    ]
    return _legacy.InlineKeyboardMarkup(rows)


def _topic_keyboard(key: str):
    rows = [
        [
            _legacy.InlineKeyboardButton(
                label,
                callback_data=(
                    f"{_CALLBACK_PREFIX}{fn_name}"
                    if fn_name.startswith("topic:")
                    else f"{_CALLBACK_PREFIX}go:{fn_name}"
                ),
            )
        ]
        for label, fn_name in _TOPICS[key][3]
    ]
    rows.append(
        [
            _legacy.InlineKeyboardButton(
                "⬅️ JACC လမ်းညွှန် ခေါင်းစဉ်များသို့",
                callback_data=f"{_CALLBACK_PREFIX}topics",
            )
        ]
    )
    return _legacy.InlineKeyboardMarkup(rows)


async def _send_topics(message) -> None:
    await message.reply_text(
        "📖 *JACC လမ်းညွှန်*\n\nဘာအကြောင်း သိချင်ပါသလဲ?\nခေါင်းစဉ်တစ်ခု ရွေးပါ။",
        parse_mode="Markdown",
        reply_markup=_topics_keyboard(),
    )


async def guide_cmd(update, context):
    """Open the 📖 JACC လမ်းညွှန် topic list (the /help command)."""
    await _send_topics(update.effective_message)


async def _start_router(update, context):
    """Keep /start, /admin, /myadmin exactly as before; add /help + guide button.

    queue_launcher's CommandHandler wrapper would normally turn "start" into
    ["start", "admin", "myadmin"] with its own router. Because this patch is
    outermost, it registers that same alias list plus "help" itself and
    delegates /start, /admin, /myadmin to queue_launcher's router unchanged,
    so no existing behaviour moves.
    """
    message = update.effective_message
    command = (
        (message.text or "").split(maxsplit=1)[0].split("@", 1)[0].lower()
    )
    if command == "/help":
        await guide_cmd(update, context)
        return
    await _queue.start_admin_router(update, context)
    if command == "/start":
        # The existing welcome message above is untouched; the guide entry
        # point follows immediately as its own prominent button, which is
        # where a user entering the bot sees it without opening the Menu.
        await message.reply_text(
            "📖 *JACC လမ်းညွှန်*\n"
            "Member အသစ်ဝင်နည်း၊ သက်တမ်းတိုးနည်း၊ Channel မတွေ့တော့ရင် "
            "ဘာလုပ်ရမလဲ စတဲ့ လမ်းညွှန်တွေ ဒီမှာ ကြည့်နိုင်ပါတယ်။",
            parse_mode="Markdown",
            reply_markup=_legacy.InlineKeyboardMarkup(
                [
                    [
                        _legacy.InlineKeyboardButton(
                            "📖 JACC လမ်းညွှန်",
                            callback_data=f"{_CALLBACK_PREFIX}topics",
                        )
                    ]
                ]
            ),
        )


def _command_handler_with_guide(command, callback, *args, **kwargs):
    """Register /help beside /start without touching any other command."""
    if command == "start":
        return _existing_command_handler(
            ["start", "admin", "myadmin", "help"],
            _start_router,
            *args,
            **kwargs,
        )
    return _existing_command_handler(command, callback, *args, **kwargs)


async def _run_existing_flow(fn_name: str, update, context) -> None:
    """Open an existing command flow from a guide button tap.

    The existing handlers read ``update.message`` (None on a callback
    update), so hand them a shim whose message is the tapped message.
    The handler itself is resolved from legacy_bot globals at tap time,
    which is the live patched version each command already runs.
    """
    handler = getattr(_legacy, fn_name, None)
    if handler is None:
        _legacy.logger.error("JACC guide: unknown flow %s", fn_name)
        return
    query = update.callback_query
    shim_update = SimpleNamespace(
        message=query.message,
        effective_message=query.message,
        effective_user=update.effective_user,
        effective_chat=update.effective_chat,
        callback_query=query,
    )
    # Command handlers may read context.args (e.g. /redeem); a callback
    # context has none, which is exactly the no-argument command behaviour.
    if getattr(context, "args", None) is None:
        try:
            context.args = []
        except Exception:
            pass
    await handler(shim_update, context)


async def button_callback(update, context):
    """Handle only 📖 JACC လမ်းညွှန် taps; delegate everything else."""
    query = update.callback_query
    callback_data = str(getattr(query, "data", "") or "")
    if not callback_data.startswith(_CALLBACK_PREFIX):
        return await _original_button_callback(update, context)

    await query.answer()
    action = callback_data[len(_CALLBACK_PREFIX):]

    if action == "topics":
        await _send_topics(query.message)
        return

    if action.startswith("topic:"):
        key = action[len("topic:"):]
        topic = _TOPICS.get(key)
        if topic is None:
            await _send_topics(query.message)
            return
        _label, title, body, _flows = topic
        await query.message.reply_text(
            f"📖 *JACC လမ်းညွှန်*\n\n*{title}*\n\n{body}",
            parse_mode="Markdown",
            reply_markup=_topic_keyboard(key),
        )
        return

    if action.startswith("go:"):
        await _run_existing_flow(action[len("go:"):], update, context)
        return

    await _send_topics(query.message)


# legacy_bot.main resolves these globals only when it registers handlers,
# so patching here (last import in the launcher) is early enough.
_legacy.CommandHandler = _command_handler_with_guide
_legacy.button_callback = button_callback
_legacy.guide_cmd = guide_cmd
