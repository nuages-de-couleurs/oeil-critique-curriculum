"""Sous-titres Accessibles FR/EN/SDH — Association Nuages de Couleurs (RNA W763012103).

Outil éducatif libre (CC BY-SA 4.0) :
- CPU Basic (gratuit) : openai/whisper-tiny (float32)
- GPU (si alloué) : openai/whisper-small (float16)
Zéro compte, zéro stockage persistant.
"""

from __future__ import annotations

import tempfile
import textwrap
from pathlib import Path
from typing import Optional

import gradio as gr
import torch
from transformers import pipeline

MAX_CHARS_PER_LINE = 42
MAX_LINES_PER_CUE = 2

_ASR_PIPELINE = None
_ACTIVE_MODEL_LABEL = ""


def get_asr_pipeline():
    """Charge paresseusement Whisper (auto-adaptation CPU / GPU)."""
    global _ASR_PIPELINE, _ACTIVE_MODEL_LABEL
    if _ASR_PIPELINE is not None:
        return _ASR_PIPELINE, _ACTIVE_MODEL_LABEL

    use_gpu = torch.cuda.is_available()
    model_id = "openai/whisper-small" if use_gpu else "openai/whisper-tiny"
    torch_dtype = torch.float16 if use_gpu else torch.float32
    device = 0 if use_gpu else -1

    _ASR_PIPELINE = pipeline(
        "automatic-speech-recognition",
        model=model_id,
        torch_dtype=torch_dtype,
        device=device,
    )
    hw_label = "GPU FP16" if use_gpu else "CPU FP32"
    _ACTIVE_MODEL_LABEL = f"{model_id} ({hw_label})"
    return _ASR_PIPELINE, _ACTIVE_MODEL_LABEL


def _format_ts(seconds: float, vtt: bool = False) -> str:
    safe_s = max(0.0, float(seconds))
    total_ms = int(round(safe_s * 1000))
    hours, rem = divmod(total_ms, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    secs, ms = divmod(rem, 1000)
    sep = "." if vtt else ","
    return f"{hours:02d}:{minutes:02d}:{secs:02d}{sep}{ms:03d}"


def _wrap_sdh(text: str, sdh_mode: bool) -> str:
    cleaned = " ".join(text.strip().split())
    if not cleaned:
        return ""
    if not sdh_mode:
        return cleaned
    lines = textwrap.wrap(
        cleaned,
        width=MAX_CHARS_PER_LINE,
        break_long_words=False,
        break_on_hyphens=False,
    )
    return "\n".join(lines[:MAX_LINES_PER_CUE])


def _build_subtitles(chunks: list[dict], sdh_mode: bool) -> tuple[str, str]:
    srt_blocks: list[str] = []
    vtt_blocks: list[str] = ["WEBVTT", ""]

    idx = 1
    for chunk in chunks:
        ts = chunk.get("timestamp") or (0.0, 0.0)
        start = 0.0 if ts[0] is None else float(ts[0])
        end = start + 3.0 if ts[1] is None else float(ts[1])
        if end <= start:
            end = start + 1.5

        body = _wrap_sdh(chunk.get("text", ""), sdh_mode=sdh_mode)
        if not body:
            continue

        srt_blocks.append(
            f"{idx}\n{_format_ts(start, vtt=False)} --> {_format_ts(end, vtt=False)}\n{body}\n"
        )
        vtt_blocks.append(
            f"{_format_ts(start, vtt=True)} --> {_format_ts(end, vtt=True)}\n{body}\n"
        )
        idx += 1

    return "\n".join(srt_blocks).strip() + "\n", "\n".join(vtt_blocks).strip() + "\n"


def transcribe_to_sdh(
    audio_path: Optional[str],
    language_choice: str,
    sdh_mode: bool,
):
    if not audio_path:
        return "", None, None, "Merci de charger un extrait audio (MP3, WAV ou M4A)."

    asr, model_label = get_asr_pipeline()
    generate_kwargs = {}
    if language_choice in ("fr", "en"):
        generate_kwargs["language"] = language_choice
        generate_kwargs["task"] = "transcribe"

    result = asr(
        audio_path,
        return_timestamps=True,
        chunk_length_s=30,
        generate_kwargs=generate_kwargs or None,
    )
    chunks = result.get("chunks") or [
        {"timestamp": (0.0, 5.0), "text": result.get("text", "")}
    ]
    srt_text, vtt_text = _build_subtitles(chunks, sdh_mode=sdh_mode)

    tmp_dir = Path(tempfile.mkdtemp(prefix="ndc_sdh_"))
    srt_file = tmp_dir / "sous_titres_accessibles.srt"
    vtt_file = tmp_dir / "sous_titres_accessibles.vtt"
    srt_file.write_text(srt_text, encoding="utf-8")
    vtt_file.write_text(vtt_text, encoding="utf-8")

    status = (
        f"Terminé · {len(chunks)} segment(s) généré(s) · Modèle : {model_label}. "
        "Pensez à relire les noms propres et ajouter les balises sonores (ex. [musique douce])."
    )
    return srt_text, str(srt_file), str(vtt_file), status


with gr.Blocks(title="Sous-titres Accessibles SDH · Nuages de Couleurs") as demo:
    gr.Markdown(
        "# Sous-titres Accessibles FR/EN/SDH\n"
        "**Association Nuages de Couleurs** (`Loi 1901` · `RNA W763012103`) — "
        "Outil gratuit basé sur **Whisper open-source** pour rendre accessibles les capsules "
        "éducatives et essais vidéo (≤ 42 car./ligne, 2 lignes max). "
        "Zéro compte, aucun fichier conservé."
    )

    with gr.Row():
        audio_in = gr.Audio(
            type="filepath",
            label="Extrait audio (MP3 / WAV / M4A — max 5 min recommandé)",
        )
        with gr.Column():
            lang_radio = gr.Radio(
                choices=[
                    ("Français", "fr"),
                    ("English", "en"),
                    ("Détection auto", "auto"),
                ],
                value="fr",
                label="Langue parlée",
            )
            sdh_chk = gr.Checkbox(
                value=True,
                label="Format SDH lisible (≤ 42 car./ligne, 2 lignes max)",
            )
            run_btn = gr.Button("Générer les sous-titres (.srt / .vtt)", variant="primary")

    status_out = gr.Textbox(label="Statut", interactive=False)
    srt_preview = gr.Textbox(label="Aperçu SRT (modifiable avant export)", lines=10)
    with gr.Row():
        srt_dl = gr.File(label="Télécharger .SRT")
        vtt_dl = gr.File(label="Télécharger .VTT")

    run_btn.click(
        fn=transcribe_to_sdh,
        inputs=[audio_in, lang_radio, sdh_chk],
        outputs=[srt_preview, srt_dl, vtt_dl, status_out],
    )

    gr.Markdown(
        "---\n"
        "*Respect de la vie privée : ne téléversez aucune voix identifiable de mineur sans "
        "consentement explicite.* · "
        "[Programme 2027](https://nuagedescouleurs.org/programme-2027.html) · "
        "[Curriculum CC BY-SA 4.0](https://github.com/nuages-de-couleurs/oeil-critique-curriculum)"
    )

if __name__ == "__main__":
    demo.launch()
