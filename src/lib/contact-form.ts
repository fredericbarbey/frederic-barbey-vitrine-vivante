const GENERIC_ERROR = "L’envoi a rencontré un problème. Merci de réessayer dans un moment.";

export async function submitContactForm(form: HTMLFormElement): Promise<void> {
  const status = form.querySelector<HTMLElement>("[data-fb-contact-status]");
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');

  if (button) button.disabled = true;
  if (status) {
    status.hidden = false;
    status.textContent = "Envoi en cours...";
  }

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    const result = (await response.json()) as { error?: string };
    if (!response.ok) throw new Error(result.error || GENERIC_ERROR);

    form.reset();
    if (status) status.textContent = "Merci, votre message a bien été enregistré.";
  } catch (error) {
    if (status) status.textContent = error instanceof Error ? error.message : GENERIC_ERROR;
  } finally {
    if (button) button.disabled = false;
  }
}
