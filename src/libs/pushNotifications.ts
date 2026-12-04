import { API } from "./api";

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const isPushSupported = () =>
  typeof window !== "undefined" &&
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

const urlBase64ToUint8Array = (base64String: string) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

const getServiceWorkerRegistration = async () => {
  const existing = await navigator.serviceWorker.getRegistration("/sw.js");
  if (existing) return existing;
  return navigator.serviceWorker.register("/sw.js");
};

export const getPushSubscriptionStatus = async (): Promise<{
  supported: boolean;
  permission: NotificationPermission | "unsupported";
  subscribed: boolean;
}> => {
  if (!isPushSupported()) {
    return { supported: false, permission: "unsupported", subscribed: false };
  }

  const permission = Notification.permission;
  const reg = await navigator.serviceWorker.getRegistration("/sw.js");
  const sub = reg ? await reg.pushManager.getSubscription() : null;

  return {
    supported: true,
    permission,
    subscribed: Boolean(sub) && permission === "granted",
  };
};

export const subscribeToPush = async () => {
  if (!isPushSupported()) {
    throw new Error("Web Push is not supported in this browser");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Notification permission denied");
  }

  const keyRes = await API.get<{ status: boolean; publicKey: string }>(
    "push/vapid-public-key"
  );
  const publicKey = keyRes.data?.publicKey;
  if (!publicKey) {
    throw new Error("Missing VAPID public key");
  }

  const registration = await getServiceWorkerRegistration();
  await navigator.serviceWorker.ready;

  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  const json = subscription.toJSON();
  await API.post(
    "push/subscribe",
    {
      endpoint: subscription.endpoint,
      keys: json.keys,
    },
    { headers: getAuthHeaders() }
  );

  return subscription;
};

export const unsubscribeFromPush = async () => {
  if (!isPushSupported()) return;

  const reg = await navigator.serviceWorker.getRegistration("/sw.js");
  const subscription = reg ? await reg.pushManager.getSubscription() : null;
  if (!subscription) return;

  await API.delete("push/unsubscribe", {
    headers: getAuthHeaders(),
    data: { endpoint: subscription.endpoint },
  });

  await subscription.unsubscribe();
};
