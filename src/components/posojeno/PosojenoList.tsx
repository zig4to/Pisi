"use client";

import { useState, useTransition } from "react";
import clsx from "@/lib/utils/clsx";
import type { LentItem } from "@/lib/types/database.types";
import { setReturnedAction } from "@/actions/posojeno";
import Button from "@/components/ui/Button";
import PosojenoDialog from "@/components/posojeno/PosojenoDialog";
import { IconChevronDown, IconChevronRight, IconPlus } from "@/components/ui/icons";

type Dialog = { kind: "new" } | { kind: "edit"; item: LentItem } | null;

export default function PosojenoList({ items }: { items: LentItem[] }) {
  const [dialog, setDialog] = useState<Dialog>(null);
  const [showReturned, setShowReturned] = useState(false);
  // takoj premakni odkljukane, preden strežnik osveži seznam
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const isReturned = (i: LentItem) => toggled[i.id] ?? i.returned_at !== null;
  const lent = items.filter((i) => !isReturned(i));
  const returned = items.filter(isReturned);
  // predlogi imen v obrazcu
  const borrowers = [...new Set(items.map((i) => i.borrower).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "sl")
  );

  const toggle = (item: LentItem, value: boolean) => {
    setToggled((t) => ({ ...t, [item.id]: value }));
    startTransition(async () => {
      const res = await setReturnedAction(item.id, value);
      if (res.error) {
        setError(res.error);
        setToggled((t) => ({ ...t, [item.id]: !value }));
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {lent.length === 0 ? "Nič ni posojeno." : `Posojeno: ${lent.length}`}
        </p>
        <Button onClick={() => setDialog({ kind: "new" })} className="bg-rose-600 hover:bg-rose-700">
          <IconPlus />
          Vnos
        </Button>
      </div>

      <div
        aria-hidden
        className="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent dark:via-gray-700"
      />
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      {lent.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-400">
          Ko komu kaj posodiš, to zapiši z gumbom Vnos.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900">
          {lent.map((item) => (
            <Row
              key={item.id}
              item={item}
              onToggle={(v) => toggle(item, v)}
              onEdit={() => setDialog({ kind: "edit", item })}
            />
          ))}
        </ul>
      )}

      {returned.length > 0 && (
        <section className="space-y-1.5 pt-2">
          <button
            type="button"
            onClick={() => setShowReturned((v) => !v)}
            className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
          >
            {showReturned ? <IconChevronDown /> : <IconChevronRight />}
            Vrnjeno ({returned.length})
          </button>
          {showReturned && (
            <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white opacity-70 dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900">
              {returned.map((item) => (
                <Row
                  key={item.id}
                  item={item}
                  returned
                  onToggle={(v) => toggle(item, v)}
                  onEdit={() => setDialog({ kind: "edit", item })}
                />
              ))}
            </ul>
          )}
        </section>
      )}

      {dialog && (
        <PosojenoDialog
          onClose={() => setDialog(null)}
          item={dialog.kind === "edit" ? dialog.item : undefined}
          borrowers={borrowers}
        />
      )}
    </div>
  );
}

function Row({
  item,
  returned,
  onToggle,
  onEdit,
}: {
  item: LentItem;
  returned?: boolean;
  onToggle: (returned: boolean) => void;
  onEdit: () => void;
}) {
  return (
    <li className="flex items-center gap-3 px-3 py-2.5">
      <input
        type="checkbox"
        checked={!!returned}
        onChange={(e) => onToggle(e.target.checked)}
        aria-label={returned ? "Ni še vrnjeno" : "Označi kot vrnjeno"}
        title={returned ? "Ni še vrnjeno" : "Vrnjeno"}
        className="h-5 w-5 flex-shrink-0 accent-rose-600"
      />
      <button type="button" onClick={onEdit} className="min-w-0 flex-1 text-left">
        <span
          className={clsx(
            "block truncate text-sm font-medium text-gray-900 dark:text-gray-100",
            returned && "line-through"
          )}
        >
          {item.name}
        </span>
        <span className="mt-0.5 block truncate text-xs text-gray-500 dark:text-gray-400">
          {[item.borrower, formatDate(item.lent_on), item.note].filter(Boolean).join(" · ")}
        </span>
      </button>
    </li>
  );
}

/** „2026-12-13“ -> „13. 12. 2026“ */
function formatDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return y && m && d ? `${d}. ${m}. ${y}` : value;
}
