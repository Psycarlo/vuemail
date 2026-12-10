---
'@vuemaildev/vuemail': minor
---

Leave the direction marks U+200E and U+200F out of the `<Preview>` padding, so spam filters such as rspamd no longer score it as hidden text. The padding sequence is now `\xa0\u200C\u200B\u200D\uFEFF`; if you post-process rendered HTML by matching the old sequence, update it.
