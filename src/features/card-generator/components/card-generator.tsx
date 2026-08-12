"use client";

import type { ChangeEvent, DragEvent } from "react";
import { useState } from "react";
import { useCardGenerator } from "@/features/card-generator/hooks/use-card-generator";
import {
  BUILDER_ORIENTATIONS,
  CARD_THEMES,
  FIELD_LIMITS,
  FILE_INPUT_ACCEPT,
  MAX_STACK_SELECTIONS,
  POPULAR_ROLES,
  POPULAR_STACKS,
  POSITION_LIMITS,
  STACK_OPTION_MAX_LENGTH,
  STACK_SEPARATOR,
  ZOOM_LIMITS,
} from "@/utils/constants";
import { CARD_TEMPLATE_LIST } from "@/utils/templates";
import { TEXT } from "@/utils/texts";
import type {
  BuilderFields,
  BuilderOrientation,
  CardTheme,
} from "@/utils/types";

type BuilderFieldProps = {
  field: keyof BuilderFields | "generatedTitle";
  label: string;
  placeholder: string;
  required?: boolean;
  readOnly?: boolean;
  showCounter?: boolean;
  value: string;
  onChange: (field: keyof BuilderFields, value: string) => void;
};

const BuilderField = ({
  field,
  label,
  placeholder,
  required = false,
  readOnly = false,
  showCounter = true,
  value,
  onChange,
}: BuilderFieldProps) => {
  const inputId = `builder-${field}`;
  const limit =
    field === "generatedTitle" ? FIELD_LIMITS.stack : FIELD_LIMITS[field];

  return (
    <label className="field" htmlFor={inputId}>
      <span className="field-label">
        <span>
          {label}
          {required ? <i aria-hidden="true"> *</i> : null}
        </span>
        {showCounter ? (
          <small aria-hidden="true">
            {value.length}/{limit}
          </small>
        ) : null}
      </span>
      <input
        id={inputId}
        type="text"
        value={value}
        placeholder={placeholder}
        maxLength={limit}
        readOnly={readOnly}
        required={required}
        autoComplete={field === "name" ? "name" : "off"}
        onChange={(event) => {
          if (field !== "generatedTitle") onChange(field, event.target.value);
        }}
      />
    </label>
  );
};

type SearchableBuilderFieldProps = {
  field: "role";
  label: string;
  placeholder: string;
  options: readonly string[];
  showCounter?: boolean;
  value: string;
  onChange: (field: keyof BuilderFields, value: string) => void;
};

type MultiSelectTechStackProps = {
  label: string;
  placeholder: string;
  options: readonly string[];
  value: string;
  onChange: (field: keyof BuilderFields, value: string) => void;
};

const MultiSelectTechStack = ({
  label,
  placeholder,
  options,
  value,
  onChange,
}: MultiSelectTechStackProps) => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const inputId = "builder-stack";
  const listId = `${inputId}-options`;
  const selected = value
    .split(STACK_SEPARATOR)
    .map((item) => item.trim())
    .filter(Boolean);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredOptions = options.filter(
    (option) =>
      !selected.some((item) => item.toLowerCase() === option.toLowerCase()) &&
      option.toLowerCase().includes(normalizedQuery),
  );
  const hasExactMatch = options.some(
    (option) => option.toLowerCase() === normalizedQuery,
  );
  const isAtLimit = selected.length >= MAX_STACK_SELECTIONS;

  const updateSelected = (items: string[]) => {
    onChange("stack", items.join(STACK_SEPARATOR));
  };

  const addOption = (option: string) => {
    const nextOption = option.trim();
    if (
      !nextOption ||
      isAtLimit ||
      selected.some((item) => item.toLowerCase() === nextOption.toLowerCase())
    ) {
      return;
    }
    updateSelected([...selected, nextOption]);
    setQuery("");
    setIsOpen(false);
  };

  return (
    <div
      className="field searchable-field multi-select-field"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setIsOpen(false);
      }}
    >
      <label className="field-label" htmlFor={inputId}>
        <span>
          {label}
          <i aria-hidden="true"> *</i>
        </span>
        <small
          aria-label={`${selected.length} of ${MAX_STACK_SELECTIONS} selected`}
        >
          {selected.length}/{MAX_STACK_SELECTIONS}
        </small>
      </label>
      <div className="multi-select-control">
        {selected.length ? (
          <div className="selected-stack-options">
            {selected.map((option) => (
              <button
                type="button"
                key={option}
                aria-label={`Remove ${option}`}
                onClick={() =>
                  updateSelected(selected.filter((item) => item !== option))
                }
              >
                {option} <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        ) : null}
        <div className="combobox-control">
          <input
            id={inputId}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-controls={listId}
            value={query}
            placeholder={isAtLimit ? TEXT.builder.stackLimit : placeholder}
            maxLength={STACK_OPTION_MAX_LENGTH}
            autoComplete="off"
            disabled={isAtLimit}
            onFocus={() => setIsOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setIsOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addOption(filteredOptions[0] ?? query);
              }
              if (event.key === "Backspace" && !query && selected.length) {
                updateSelected(selected.slice(0, -1));
              }
            }}
          />
          <button
            type="button"
            aria-label={`${isOpen ? "Close" : "Open"} ${label} options`}
            aria-expanded={isOpen}
            disabled={isAtLimit}
            onClick={() => setIsOpen((current) => !current)}
          >
            ▾
          </button>
        </div>
      </div>
      {isOpen && !isAtLimit ? (
        <div
          className="combobox-options"
          id={listId}
          role="listbox"
          aria-multiselectable="true"
        >
          {filteredOptions.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected="false"
              key={option}
              onClick={() => addOption(option)}
            >
              {option}
            </button>
          ))}
          {query.trim() && !hasExactMatch ? (
            <button
              className="combobox-custom-option"
              type="button"
              role="option"
              aria-selected="false"
              onClick={() => addOption(query)}
            >
              {TEXT.builder.addCustom} “{query.trim()}”
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

const SearchableBuilderField = ({
  field,
  label,
  placeholder,
  options,
  showCounter = true,
  value,
  onChange,
}: SearchableBuilderFieldProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const inputId = `builder-${field}`;
  const listId = `${inputId}-options`;
  const limit = FIELD_LIMITS[field];
  const normalizedValue = value.trim().toLowerCase();
  const filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(normalizedValue),
  );
  const hasExactMatch = options.some(
    (option) => option.toLowerCase() === normalizedValue,
  );

  return (
    <div
      className="field searchable-field"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setIsOpen(false);
      }}
    >
      <label className="field-label" htmlFor={inputId}>
        <span>
          {label}
          <i aria-hidden="true"> *</i>
        </span>
        {showCounter ? (
          <small aria-hidden="true">
            {value.length}/{limit}
          </small>
        ) : null}
      </label>
      <div className="combobox-control">
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listId}
          value={value}
          placeholder={placeholder}
          maxLength={limit}
          required
          autoComplete="off"
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            onChange(field, event.target.value);
            setIsOpen(true);
          }}
        />
        <button
          type="button"
          aria-label={`${isOpen ? "Close" : "Open"} ${label} options`}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
        >
          ▾
        </button>
      </div>
      {isOpen ? (
        <div className="combobox-options" id={listId} role="listbox">
          {filteredOptions.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={option === value}
              key={option}
              onClick={() => {
                onChange(field, option);
                setIsOpen(false);
              }}
            >
              {option}
            </button>
          ))}
          {value.trim() && !hasExactMatch ? (
            <button
              className="combobox-custom-option"
              type="button"
              role="option"
              aria-selected="false"
              onClick={() => setIsOpen(false)}
            >
              {TEXT.builder.useCustom} “{value.trim()}”
            </button>
          ) : null}
          {!filteredOptions.length && !value.trim() ? (
            <p>{TEXT.builder.noOptions}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export const CardGenerator = () => {
  const {
    builderFields,
    builderOrientation,
    builderTitle,
    generateBuilderTitle,
    cardTheme,
    canExport,
    canvasRef,
    crop,
    download,
    error,
    format,
    hasPhoto,
    photoName,
    resetCrop,
    selectPhoto,
    setCrop,
    setBuilderOrientation,
    setCardTheme,
    setFormat,
    setZoom,
    shareOnX,
    status,
    template,
    updateBuilderField,
    zoom,
  } = useCardGenerator();
  const [isDropActive, setIsDropActive] = useState(false);

  const selectFirstFile = (files: FileList | null) => {
    const file = files?.[0];
    if (file) {
      void selectPhoto(file);
    }
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    selectFirstFile(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDropActive(false);
    selectFirstFile(event.dataTransfer.files);
  };

  const isBusy =
    status === "decoding" ||
    status === "generating-title" ||
    status === "exporting" ||
    status === "publishing";

  const nudgePosition = (axis: "x" | "y", delta: number) => {
    const value = Math.min(
      POSITION_LIMITS.max,
      Math.max(POSITION_LIMITS.min, crop[axis] + delta),
    );
    setCrop({ ...crop, [axis]: value });
  };

  const nudgeZoom = (delta: number) => {
    const value = Math.min(
      ZOOM_LIMITS.max,
      Math.max(ZOOM_LIMITS.min, zoom + delta),
    );
    setZoom(Number(value.toFixed(2)));
  };

  return (
    <section
      className="generator generator-scene"
      aria-label="HH Goa card generator"
    >
      <div className="control-panel" aria-busy={isBusy}>
        <div className="control-section control-section--format">
          <p className="step-label">{TEXT.steps.format}</p>
          <h2>{TEXT.format.title}</h2>
          <div className="format-options">
            {CARD_TEMPLATE_LIST.map((option) => (
              <button
                className={[
                  "format-option",
                  format === option.id ? "format-option--selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                type="button"
                key={option.id}
                aria-pressed={format === option.id}
                onClick={() => setFormat(option.id)}
              >
                <span className="format-icon" aria-hidden="true">
                  {option.id === "basic" ? "◎" : "▣"}
                </span>
                <span>
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </span>
                <i aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="format-customization">
            <fieldset className="builder-choice-group">
              <legend>{TEXT.builder.theme}</legend>
              <div className="theme-options">
                {CARD_THEMES.map((theme) => (
                  <button
                    className={
                      cardTheme === theme
                        ? "theme-option theme-option--selected"
                        : "theme-option"
                    }
                    type="button"
                    key={theme}
                    aria-label={TEXT.builder[theme]}
                    aria-pressed={cardTheme === theme}
                    onClick={() => setCardTheme(theme as CardTheme)}
                  >
                    <span
                      className={`theme-swatch theme-swatch--${theme}`}
                      aria-hidden="true"
                    />
                    {TEXT.builder[theme]}
                  </button>
                ))}
              </div>
            </fieldset>
            {format === "builder" ? (
              <fieldset className="builder-choice-group">
                <legend>{TEXT.builder.orientation}</legend>
                <div className="segmented-options">
                  {BUILDER_ORIENTATIONS.map((orientation) => (
                    <button
                      className={
                        builderOrientation === orientation
                          ? "segmented-option segmented-option--selected"
                          : "segmented-option"
                      }
                      type="button"
                      key={orientation}
                      aria-pressed={builderOrientation === orientation}
                      onClick={() =>
                        setBuilderOrientation(orientation as BuilderOrientation)
                      }
                    >
                      <span
                        className={`orientation-icon orientation-icon--${orientation}`}
                        aria-hidden="true"
                      />
                      {TEXT.builder[orientation]}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}
          </div>
        </div>

        <div className="control-section control-section--upload">
          <p className="step-label">{TEXT.steps.upload}</p>
          <label
            className={[
              "upload-zone",
              isDropActive ? "upload-zone--active" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onDragEnter={(event) => {
              event.preventDefault();
              setIsDropActive(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setIsDropActive(false)}
            onDrop={handleDrop}
          >
            <input
              className="visually-hidden"
              type="file"
              accept={FILE_INPUT_ACCEPT}
              onChange={handleInput}
              disabled={status === "decoding"}
            />
            <span className="upload-icon" aria-hidden="true">
              ↗
            </span>
            <span className="upload-copy">
              <strong>
                {hasPhoto ? TEXT.upload.replace : TEXT.upload.title}
              </strong>
              <small>
                {status === "decoding"
                  ? TEXT.upload.decoding
                  : TEXT.upload.description}
              </small>
              {photoName ? <em>{photoName}</em> : null}
            </span>
            <span className="upload-action">{TEXT.upload.action}</span>
          </label>
        </div>

        <div
          className={[
            "control-section",
            "control-section--adjust",
            hasPhoto ? "" : "control-section--muted",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <p className="step-label">{TEXT.steps.adjust}</p>
          <div className="section-title-row">
            <h2>{TEXT.adjust.title}</h2>
            <button
              className="text-button"
              type="button"
              onClick={resetCrop}
              disabled={!hasPhoto}
            >
              {TEXT.adjust.reset}
            </button>
          </div>
          <p className="helper-text">{TEXT.adjust.help}</p>

          <label className="position-control">
            <span>{TEXT.adjust.horizontal}</span>
            <button
              type="button"
              aria-label="Decrease X position"
              onClick={() => nudgePosition("x", -1)}
              disabled={!hasPhoto}
            >
              −
            </button>
            <input
              type="range"
              min={POSITION_LIMITS.min}
              max={POSITION_LIMITS.max}
              step={POSITION_LIMITS.step}
              value={crop.x}
              disabled={!hasPhoto}
              onChange={(event) =>
                setCrop({ ...crop, x: Number(event.target.value) })
              }
            />
            <button
              type="button"
              aria-label="Increase X position"
              onClick={() => nudgePosition("x", 1)}
              disabled={!hasPhoto}
            >
              +
            </button>
            <output>{crop.x}</output>
          </label>
          <label className="position-control">
            <span>{TEXT.adjust.vertical}</span>
            <button
              type="button"
              aria-label="Decrease Y position"
              onClick={() => nudgePosition("y", -1)}
              disabled={!hasPhoto}
            >
              −
            </button>
            <input
              type="range"
              min={POSITION_LIMITS.min}
              max={POSITION_LIMITS.max}
              step={POSITION_LIMITS.step}
              value={crop.y}
              disabled={!hasPhoto}
              onChange={(event) =>
                setCrop({ ...crop, y: Number(event.target.value) })
              }
            />
            <button
              type="button"
              aria-label="Increase Y position"
              onClick={() => nudgePosition("y", 1)}
              disabled={!hasPhoto}
            >
              +
            </button>
            <output>{crop.y}</output>
          </label>
          <label className="position-control">
            <span>{TEXT.adjust.zoom}</span>
            <button
              type="button"
              aria-label="Decrease zoom"
              onClick={() => nudgeZoom(-ZOOM_LIMITS.step)}
              disabled={!hasPhoto || zoom <= ZOOM_LIMITS.min}
            >
              −
            </button>
            <input
              type="range"
              min={ZOOM_LIMITS.min}
              max={ZOOM_LIMITS.max}
              step={ZOOM_LIMITS.step}
              value={zoom}
              disabled={!hasPhoto}
              onChange={(event) => setZoom(Number(event.target.value))}
            />
            <button
              type="button"
              aria-label="Increase zoom"
              onClick={() => nudgeZoom(ZOOM_LIMITS.step)}
              disabled={!hasPhoto || zoom >= ZOOM_LIMITS.max}
            >
              +
            </button>
            <output>{zoom.toFixed(2)}×</output>
          </label>
        </div>

        {format === "builder" ? (
          <div className="control-section control-section--details">
            <p className="step-label">{TEXT.steps.details}</p>
            <h2>{TEXT.builder.title}</h2>
            <div className="builder-fields">
              <BuilderField
                field="name"
                label={TEXT.builder.name}
                placeholder={TEXT.builder.namePlaceholder}
                value={builderFields.name}
                required
                onChange={updateBuilderField}
              />
              <SearchableBuilderField
                field="role"
                label={TEXT.builder.role}
                placeholder={TEXT.builder.rolePlaceholder}
                value={builderFields.role}
                showCounter={false}
                options={POPULAR_ROLES}
                onChange={updateBuilderField}
              />
              <MultiSelectTechStack
                label={TEXT.builder.stack}
                placeholder={TEXT.builder.stackPlaceholder}
                value={builderFields.stack}
                options={POPULAR_STACKS}
                onChange={updateBuilderField}
              />
            </div>
            <div className="generated-title-field">
              <BuilderField
                field="generatedTitle"
                label={TEXT.builder.generatedTitle}
                placeholder={TEXT.builder.titleEmpty}
                value={builderTitle}
                readOnly
                showCounter={false}
                onChange={() => undefined}
              />
              <button
                className="ai-title-button"
                type="button"
                aria-label={
                  status === "generating-title"
                    ? TEXT.builder.generatingTitle
                    : builderTitle
                      ? TEXT.builder.regenerateTitle
                      : TEXT.builder.generateTitle
                }
                title={
                  builderTitle
                    ? TEXT.builder.regenerateTitle
                    : TEXT.builder.generateTitle
                }
                onClick={() => void generateBuilderTitle(builderTitle)}
                disabled={
                  isBusy ||
                  !builderFields.name ||
                  !builderFields.role ||
                  !builderFields.stack
                }
              >
                {status === "generating-title" ? "…" : "✦"}
              </button>
            </div>
          </div>
        ) : null}

        {error ? (
          <p className="error-message" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <div className="preview-panel">
        <div className="preview-heading">
          <div>
            <p className="step-label step-label--light">
              {TEXT.preview.eyebrow}
            </p>
            <h2>
              {format === "basic"
                ? TEXT.preview.basicTitle
                : TEXT.preview.builderTitle}
              {format === "builder" && builderFields.builderId ? (
                <span className="preview-builder-id">
                  #{builderFields.builderId}
                </span>
              ) : null}
            </h2>
          </div>
          <span className="live-pill">
            <i aria-hidden="true" /> Live
          </span>
        </div>

        <div
          className={[
            "canvas-shell",
            `canvas-shell--${format}`,
            format === "builder"
              ? `canvas-shell--builder-${builderOrientation}`
              : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={{ aspectRatio: `${template.width} / ${template.height}` }}
        >
          <canvas
            ref={canvasRef}
            className="preview-canvas"
            role="img"
            aria-label={`Preview of your HH Goa ${template.label}`}
          />
        </div>

        <div className="result-actions">
          <button
            className="primary-action"
            type="button"
            disabled={!canExport || isBusy}
            onClick={() => void download()}
          >
            <span aria-hidden="true">↓</span>
            {status === "exporting"
              ? TEXT.actions.exporting
              : TEXT.actions.download}
          </button>
          <button
            className="secondary-action"
            type="button"
            disabled={!canExport || isBusy}
            onClick={() => void shareOnX()}
          >
            <span aria-hidden="true">↗</span>
            {status === "publishing"
              ? TEXT.actions.publishing
              : TEXT.actions.share}
          </button>
        </div>
      </div>
    </section>
  );
};
