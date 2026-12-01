/** The closed campaign never imports checkout or opens a hosted purchase URL. */
export function bindGiftCardButton(root: Document): void {
  const notice = root.querySelector<HTMLDialogElement>("#sale-ended");
  if (!notice) return;
  for (const trigger of root.querySelectorAll<HTMLButtonElement>("[data-purchase]")) {
    trigger.addEventListener("click", () => {
      if (!notice.open) notice.showModal();
    });
  }
  root.querySelector("#sale-ended-close")?.addEventListener("click", () => {
    notice.close();
  });
}
