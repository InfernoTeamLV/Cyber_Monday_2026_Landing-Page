import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { bindGiftCardButton } from "../src/gift-card-trigger.ts";

function fixture() {
  let opens = 0;
  const button = () => {
    const listeners = new Map();
    return {
      addEventListener: (type, fn) => listeners.set(type, fn),
      click: () => listeners.get("click")()
    };
  };
  const triggers = [button(), button(), button(), button()];
  const close = button();
  const notice = {
    open: false,
    showModal() {
      this.open = true;
      opens++;
    },
    close() {
      this.open = false;
    }
  };
  bindGiftCardButton({
    querySelector: (selector) => (selector === "#sale-ended" ? notice : close),
    querySelectorAll: () => triggers
  });
  return { triggers, close, notice, opens: () => opens };
}

test("every purchase control opens the ended-sale notice and can be closed", () => {
  const f = fixture();
  for (const trigger of f.triggers) {
    trigger.click();
    assert.equal(f.notice.open, true);
    f.close.click();
    assert.equal(f.notice.open, false);
  }
  assert.equal(f.opens(), f.triggers.length);
});

test("repeated activation does not reopen an already open modal", () => {
  const f = fixture();
  f.triggers[0].click();
  f.triggers[0].click();
  assert.equal(f.opens(), 1);
});

test("missing notice fails closed without attaching purchase behavior", () => {
  bindGiftCardButton({
    querySelector: () => null,
    querySelectorAll: () => assert.fail("No purchase handlers should be attached")
  });
});

test("the closed page exposes no vendor purchase paths, even without JavaScript", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.doesNotMatch(html, /mindbodyonline|<iframe|50% off|gift-card-option/);
  assert.match(html, /data-purchase/);
  assert.match(html, /This sale is no longer active\./);
  assert.match(html, /<dialog/);
  const trigger = await readFile(
    new URL("../src/gift-card-trigger.ts", import.meta.url),
    "utf8"
  );
  assert.doesNotMatch(trigger, /import\(|location\.|https:\/\/|createGiftCardCheckout/);
});
