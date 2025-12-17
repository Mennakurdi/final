import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import api from "../../../api/axios";

export default function DisputesIndexPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    api.get("/performance/disputes").then((r) => setItems(r.data));
  }, []);

  return (
    <div className="p-6">
      <h1>Disputes</h1>

      {items.map((d) => (
        <div key={d._id}>
          {d.status} – {d.reason}
          <button onClick={() => router.push(`/performance/disputes/${d._id}`)}>
            View
          </button>
        </div>
      ))}
    </div>
  );
}
