"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { filterMvpSubjectIds } from "@/lib/mvp-subjects";
import { fetchMvpSubjectsCatalog } from "@/lib/profil-preferences";
import { getDomainStyle } from "@/lib/niche-data";
import { CheckSvg } from "@/components/DomainCover";

interface NicheItem {
  id: number;
  name: string;
}

function isNicheSelected(selectedIds: number[], nicheId: number): boolean {
  return selectedIds.some((id) => Number(id) === Number(nicheId));
}

export default function SettingsNicheSelector() {
  const router = useRouter();

  const [availableNiches, setAvailableNiches] = useState<NicheItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setIsLoading(true);
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        const catalog = await fetchMvpSubjectsCatalog(supabase);
        if (cancelled) return;

        setAvailableNiches(
          catalog.map((s) => ({
            id: s.id_sujet,
            name: s.nom,
          }))
        );

        if (user) {
          const res = await fetch("/api/profile/preferences", {
            cache: "no-store",
          });
          const payload = await res.json();
          if (!cancelled) {
            if (res.ok) {
              setSelectedIds(filterMvpSubjectIds(payload.subjectIds ?? []));
            } else {
              setSelectedIds([]);
            }
          }
        } else if (!cancelled) {
          setSelectedIds([]);
        }
      } catch (error) {
        console.error("Error loading niches:", error);
        if (!cancelled) {
          setMessage({
            type: "error",
            text: "Erreur lors du chargement des préférences.",
          });
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggle = (id: number) => {
    setSelectedIds((prev) => {
      const normalized = filterMvpSubjectIds(prev);
      return normalized.includes(id)
        ? normalized.filter((x) => x !== id)
        : [...normalized, id];
    });
    if (message) setMessage(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);

    const idsToSave = filterMvpSubjectIds(selectedIds);

    try {
      if (idsToSave.length === 0) {
        setMessage({
          type: "error",
          text: "Veuillez sélectionner au moins une niche.",
        });
        return;
      }

      const res = await fetch("/api/profile/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectIds: idsToSave }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error ?? "Échec de la sauvegarde");
      }

      const savedIds = filterMvpSubjectIds(payload.subjectIds ?? idsToSave);
      setSelectedIds(savedIds);
      setMessage({
        type: "success",
        text: "Préférences sauvegardées avec succès !",
      });
      router.refresh();
    } catch (error) {
      console.error("Error saving:", error);
      setMessage({
        type: "error",
        text:
          "Erreur lors de la sauvegarde : " +
          (error instanceof Error ? error.message : "inconnue"),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const selectedCount = filterMvpSubjectIds(selectedIds).length;

  if (isLoading) {
    return (
      <div className="panel" style={{ padding: 32, textAlign: "center" }}>
        <span className="muted">Chargement de vos niches...</span>
      </div>
    );
  }

  return (
    <div className="panel" style={{ marginTop: 0 }}>
      <div className="panel-h">
        <div>
          <h2>Vos Niches</h2>
          <p className="muted" style={{ fontSize: 13, margin: "4px 0 0" }}>
            Sélectionnez les domaines qui vous intéressent pour personnaliser
            votre veille.
          </p>
        </div>
      </div>

      <div style={{ padding: 20 }}>
        {message && (
          <div
            className={`mb-4 p-3 rounded-xl text-sm font-medium ${
              message.type === "success"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
            role={message.type === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            {message.text}
          </div>
        )}

        <div className="pick-grid" style={{ marginTop: 0 }}>
          {availableNiches.map((niche) => {
            const d = getDomainStyle(niche.name);
            const selected = isNicheSelected(selectedIds, niche.id);
            return (
              <button
                key={niche.id}
                type="button"
                className="pick"
                aria-pressed={selected}
                onClick={() => handleToggle(niche.id)}
              >
                <span
                  className="dom-ic"
                  style={{ background: d.soft, width: 38, height: 38 }}
                >
                  <i style={{ background: d.color }} />
                </span>
                <span style={{ fontWeight: 600, color: "var(--dark)" }}>
                  {niche.name}
                </span>
                <span className="ck">
                  <CheckSvg />
                </span>
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 22,
            paddingTop: 18,
            borderTop: "1px solid var(--line)",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span className="muted" style={{ fontSize: 14 }}>
            {selectedCount} niche{selectedCount > 1 ? "s" : ""} sélectionnée
            {selectedCount > 1 ? "s" : ""}
          </span>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="btn btn-dark btn-sm"
            style={
              isSaving ? { opacity: 0.6, cursor: "not-allowed" } : undefined
            }
          >
            {isSaving ? "Sauvegarde..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}
