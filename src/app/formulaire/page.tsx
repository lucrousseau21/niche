"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { createClient as createBrowserClient } from "@/lib/supabase/client";
import { fetchMvpSubjectsCatalog } from "@/lib/profil-preferences";
import { filterMvpSubjectIds } from "@/lib/mvp-subjects";
import { getDomainStyle } from "@/lib/niche-data";
import { ArrowRightSvg, CheckSvg, SparkSvg } from "@/components/DomainCover";

const supabase = createBrowserClient();

type Level = "Débutant" | "Intermédiaire" | "Expert";

const LEVEL_DATA: { name: Level; label: string; description: string }[] = [
  {
    name: "Débutant",
    label: "Découverte",
    description: "Les bases, sans jargon. Concepts clés et vulgarisation.",
  },
  {
    name: "Intermédiaire",
    label: "Pratique",
    description: "Ce que ça change pour vous. Actions concrètes et méthodes.",
  },
  {
    name: "Expert",
    label: "Expert",
    description: "Analyse approfondie, KPI et enjeux stratégiques.",
  },
];

interface NicheItem {
  id: string;
  name: string;
  description?: string;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedNicheIds, setSelectedNicheIds] = useState<string[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);

  const [availableNiches, setAvailableNiches] = useState<NicheItem[]>([]);
  const [isLoadingNiches, setIsLoadingNiches] = useState(true);
  const [nicheError, setNicheError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchNiches = async () => {
      setIsLoadingNiches(true);
      setNicheError(null);

      const catalog = await fetchMvpSubjectsCatalog(supabase);
      if (catalog.length === 0) {
        setNicheError("Aucune niche disponible.");
        setIsLoadingNiches(false);
        return;
      }

      setAvailableNiches(
        catalog.map((item) => ({
          id: String(item.id_sujet),
          name: item.nom,
          description: item.description,
        }))
      );
      setIsLoadingNiches(false);
    };

    fetchNiches();
  }, []);

  const handleNicheSelection = (nicheId: string) => {
    setSelectedNicheIds((prev) =>
      prev.includes(nicheId)
        ? prev.filter((id) => id !== nicheId)
        : [...prev, nicheId]
    );
  };

  const handleSubmit = async () => {
    if (!selectedLevel || selectedNicheIds.length === 0) return;
    setIsSubmitting(true);

    try {
      const {
        data: { session },
        error: authError,
      } = await supabase.auth.getSession();

      if (authError || !session) {
        alert("Erreur : Utilisateur non connecté. Veuillez vous reconnecter.");
        router.push("/login");
        return;
      }

      const ids = filterMvpSubjectIds(selectedNicheIds);
      const res = await fetch("/api/profile/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectIds: ids,
          grade: selectedLevel,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        alert(payload.error ?? "Erreur lors de la sauvegarde du profil.");
      } else {
        router.push("/");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      alert(`Erreur inattendue : ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main
        className="wrap"
        style={{
          paddingTop: 48,
          paddingBottom: 72,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          className="modal"
          style={{
            maxHeight: "none",
            transform: "none",
            border: "1px solid var(--line)",
          }}
        >
          <div className="mod-h">
            <Image
              src="/images/Logo 1.svg"
              alt="Niche"
              width={90}
              height={30}
              className="h-7 w-auto"
            />
            <div className="prog" aria-hidden="true">
              <i style={{ width: `${(step / 2) * 100}%` }} />
            </div>
            <span className="muted" style={{ fontSize: 13 }}>
              Étape {step}/2
            </span>
          </div>

          <div className="mod-b">
            {step === 1 && (
              <>
                <div className="kicker">Configuration</div>
                <h1 style={{ fontSize: 28, marginTop: 6 }}>
                  Quelles niches voulez-vous suivre ?
                </h1>
                <p className="lead" style={{ marginTop: 8 }}>
                  Choisissez les domaines qui vous intéressent. Vous pourrez en
                  changer à tout moment.
                </p>

                {isLoadingNiches && (
                  <div
                    className="empty"
                    style={{ marginTop: 22 }}
                    role="status"
                    aria-live="polite"
                  >
                    Chargement des niches...
                  </div>
                )}
                {nicheError && (
                  <div
                    className="empty"
                    style={{ marginTop: 22, color: "#b91c1c" }}
                    role="alert"
                  >
                    Erreur de chargement : {nicheError}
                  </div>
                )}

                {!isLoadingNiches && !nicheError && (
                  <div className="pick-grid">
                    {availableNiches.map((niche) => {
                      const d = getDomainStyle(niche.name);
                      const isSelected = selectedNicheIds.includes(niche.id);
                      return (
                        <button
                          key={niche.id}
                          type="button"
                          className="pick"
                          aria-pressed={isSelected}
                          onClick={() => handleNicheSelection(niche.id)}
                        >
                          <span
                            className="dom-ic"
                            style={{
                              background: d.soft,
                              width: 38,
                              height: 38,
                            }}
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
                )}
              </>
            )}

            {step === 2 && (
              <>
                <div className="kicker">Personnalisation</div>
                <h1 style={{ fontSize: 28, marginTop: 6 }}>
                  Quel est votre niveau de lecture ?
                </h1>
                <p className="lead" style={{ marginTop: 8 }}>
                  Notre IA adapte le vocabulaire et la profondeur d’analyse de
                  vos veilles selon ce choix.
                </p>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                    marginTop: 22,
                  }}
                >
                  {LEVEL_DATA.map((lv) => (
                    <button
                      key={lv.name}
                      type="button"
                      className="opt"
                      aria-pressed={selectedLevel === lv.name}
                      onClick={() => setSelectedLevel(lv.name)}
                    >
                      <b>
                        {lv.label} ({lv.name})
                      </b>
                      <span>{lv.description}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="mod-f">
            {step === 1 ? (
              <>
                <span
                  className="muted"
                  style={{ alignSelf: "center", fontSize: 14 }}
                >
                  {selectedNicheIds.length} niche
                  {selectedNicheIds.length > 1 ? "s" : ""} sélectionnée
                  {selectedNicheIds.length > 1 ? "s" : ""}
                </span>
                <button
                  type="button"
                  className="btn btn-dark"
                  disabled={
                    selectedNicheIds.length === 0 ||
                    isLoadingNiches ||
                    Boolean(nicheError)
                  }
                  style={
                    selectedNicheIds.length === 0
                      ? { opacity: 0.5, cursor: "not-allowed" }
                      : undefined
                  }
                  onClick={() => setStep(2)}
                >
                  Continuer <ArrowRightSvg />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setStep(1)}
                >
                  Retour
                </button>
                <button
                  type="button"
                  className="btn btn-dark"
                  disabled={!selectedLevel || isSubmitting}
                  style={
                    !selectedLevel || isSubmitting
                      ? { opacity: 0.5, cursor: "not-allowed" }
                      : undefined
                  }
                  onClick={handleSubmit}
                >
                  {isSubmitting ? "Enregistrement..." : "Créer mon espace"}
                  <SparkSvg />
                </button>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
