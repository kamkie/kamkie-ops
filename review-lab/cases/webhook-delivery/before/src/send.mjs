export async function sendWebhook(request, delivery, settings) {
  const response = await request(delivery.url, {
    method: 'POST',
    body: JSON.stringify(delivery.payload),
    timeout: settings.timeoutSeconds * 1000,
  });
  return response.status >= 200 && response.status < 300;
}
