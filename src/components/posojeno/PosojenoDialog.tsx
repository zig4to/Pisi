"use client";

import { useState, useTransition } from "react";
import type { LentItem } from "@/lib/types/database.types";
import { createLentAction, deleteLentAction, updateLentAction } from "@/actions/posojeno";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import SuggestionChips from "@/components/kesiii/SuggestionChips";

const ROSE_BTN = "bg-rose-600 hover:bg-rose-700 disabled:bg-rose-300 dark:disabled:bg-rose-900";

/** današnji datum v lokalnem času kot YYYY-MM-DD */
function today() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Vnos ali urejanje posojene stvari. Starš ga izriše samo, ko je odprt, zato se
 * obrazec ob vsakem odprtju začne na novo.
 */
export default function PosojenoDialog({
  onClose,
  item,
  borrowers,
}: {
  onClose: () => void;
  item?: LentItem;
  /** že vpisana imena (predlogi) */
  borrowers: string[];
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [borrower, setBorrower] = useState(item?.borrower ?? "");
  const [lentOn, setLentOn] = useState(item?.lent_on ?? today());
  const [note, setNote] = useState(item?.note ?? "");
  const [borrowerFocused, setBorrowerFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const typed = borrower.trim().toLowerCase();
  const suggestions = borrowers.filter(
    (b) => b.toLowerCase().includes(typed) && b.toLowerCase() !== typed
  );

  const submit = () => {
    const input = { name, borrower, note, lentOn };
    startTransition(async () => {
      const res = item ? await updateLentAction(item.id, input) : await createLentAction(input);
      if (res.error) return setError(res.error);
      onClose();
    });
  };

  return (
    <Modal open onClose={onClose} title={item ? "Uredi vnos" : "Kaj si posodil?"}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="space-y-4"
      >
        <Field label="Stvar" htmlFor="posojeno-name">
          <Input
            id="posojeno-name"
            autoFocus={!item}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="npr. vrtalnik, knjiga"
          />
        </Field>

        <div>
          <Field label="Komu" htmlFor="posojeno-borrower">
            <Input
              id="posojeno-borrower"
              value={borrower}
              onChange={(e) => setBorrower(e.target.value)}
              onFocus={() => setBorrowerFocused(true)}
              onBlur={() => setBorrowerFocused(false)}
              placeholder="npr. Miha"
            />
          </Field>
          {borrowerFocused && suggestions.length > 0 && (
            <div className="mt-2">
              <SuggestionChips suggestions={suggestions} onPick={setBorrower} />
            </div>
          )}
        </div>

        <Field label="Kdaj" htmlFor="posojeno-date">
          <Input
            id="posojeno-date"
            type="date"
            value={lentOn}
            onChange={(e) => setLentOn(e.target.value)}
          />
        </Field>

        <Field label="Opomba" htmlFor="posojeno-note">
          <Input
            id="posojeno-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="neobvezno"
          />
        </Field>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="flex items-center justify-between gap-2">
          {item ? (
            <Button
              type="button"
              variant="ghost"
              className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
              disabled={pending}
              onClick={() => {
                if (!confirm(`Izbrišem „${item.name}“?`)) return;
                startTransition(async () => {
                  const res = await deleteLentAction(item.id);
                  if (res.error) return setError(res.error);
                  onClose();
                });
              }}
            >
              Izbriši
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Prekliči
            </Button>
            <Button type="submit" disabled={pending} className={ROSE_BTN}>
              {pending ? "Shranjujem …" : "Shrani"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
