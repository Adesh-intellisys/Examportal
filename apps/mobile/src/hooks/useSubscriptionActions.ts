import { useState } from "react";
import {
  Subscription, SubStatus, updateSubscriptionStatuses,
} from "../services/subscriptionService";
import { useToast } from "../context/ToastContext";

// shared by the Subscription screen and the View All screen
export default function useSubscriptionActions(reload: () => Promise<void> | void) {
  const toast = useToast();
  const [menuSub, setMenuSub] = useState<Subscription | null>(null);
  const [details, setDetails] = useState<Subscription | null>(null);

  const changeStatus = async (sub: Subscription, status: SubStatus) => {
    const previous = sub.status;
    await updateSubscriptionStatuses([{ id: sub.id, status }]);
    await reload();
    toast(`${sub.student}'s subscription ${status === "Cancelled" ? "cancelled" : "reactivated"}`, {
      actionLabel: "Undo",
      onAction: async () => {
        await updateSubscriptionStatuses([{ id: sub.id, status: previous }]);
        await reload();
      },
    });
  };

  return { menuSub, setMenuSub, details, setDetails, changeStatus };
}