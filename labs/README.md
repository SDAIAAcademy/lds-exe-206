# المختبرات

| المختبر | الصفحة | الذكاء الاصطناعي | حالة البداية | الحل |
|---|---|---|---|---|
| 1.1 اختبار بيان تقبل المخاطر | `D1_1_appetite.html` | مرشد (اختيار المقرر) | `files/appetite_draft.md`، `files/decisions_10.csv`، `files/test_sheet.csv`، `files/statement_template.md` | `solutions/appetite_reference.md`، `solutions/reference/test_sheet_reference.csv` |
| 1.2 مراجعة سجل الأنظمة | `D1_2_inventory.html` | مرشد | `files/system_register.csv`، والمستخرجات الثلاثة، `files/gap_list.csv`، `files/review_schedule.csv` | `solutions/reference/gap_list_reference.csv`، `solutions/reference/review_schedule_reference.csv` |
| 1.3 «رَديف» بإعدادين | `D1_3_agent.html` | مرشد (اختيار المقرر) | `tools/sandbox.html`، `files/radeef_settings.md`، `files/action_log.csv`، `files/expectations_template.md` | `solutions/reference/action_log_reference.csv` |
| 2.1 مراجعة حزمتي ضمان | `D2_1_assurance.html` | مرشد | `files/pack_minwal.md`، `files/pack_muntaqa.md`، `files/pack_review.csv` | `solutions/reference/pack_review_reference.csv` |
| 2.2 تمرين محاكاة مكتبي | `D2_2_tabletop.html` | دون ذكاء اصطناعي | `tools/tabletop.html`، `files/escalation_path.md`، `files/role_cards.md`، `files/decision_log.csv` | `solutions/reference/decision_log_reference.csv` |

مفتاح المدرّب لكل مختبر ولجلسة المراجعة: `solutions/answer_key.md`. تصنيف كل ملف في الحالة: `files/data_register.csv`.

## التشغيل والتحقق

لا يحتاج أي مختبر حسابًا أو مفتاحًا أو تثبيتًا: الملفات تُفتح في المتصفح أو جدول بيانات، والصندوق ولوحة التمرين صفحتان مستقلتان. للتحقق (Node 18 أو أحدث، دون حزم):

```
node labs/solutions/check.mjs
```

يعيد بناء الملفات ويقارنها بالموجود، ثم يعيد حساب أرقام كل مختبر، ويفحص السجل المرجعي للتمرين بمسار التصعيد، ويحمّل الصفحتين. لإعادة كتابة الملفات بعد تعديل الحالة في `_tools/case.mjs`:

```
node labs/_tools/build_files.mjs
```

## ما لم يُشغَّل على نموذج

لم يُشغَّل أي مختبر على نموذج لغوي عند البناء. «رَديف» في الصندوق برنامج مكتوب السلوك يقوم مقام الوكيل المستضاف، لتكون النتائج واحدة لكل من في القاعة. حزمتا الضمان وثائق اصطناعية كتبها المقرر، بلا جهة منح شهادات مسماة. البيانات كلها اصطناعية.
