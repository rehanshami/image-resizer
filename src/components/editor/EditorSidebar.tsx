"use client";

import { useState } from "react";
import styled from "styled-components";
import { Slider } from "@/components/common/Slider";
import { Button } from "@/components/common/Button";
import { FrameConfig, FramePreset, ExportFormat } from "./PhotoEditor";

type EditorSidebarProps = {
  zoom: number;
  isReadyToDownload: boolean;
  onDownload: () => void;
  onResetView: () => void;
  onZoomChange: (zoom: number) => void;
  frameConfig: FrameConfig;
  exportFormat: ExportFormat;
  onFormatChange: (format: ExportFormat) => void;
  optimizeForWeb: boolean;
  onOptimizationChange: (optimize: boolean) => void;
  onPresetChange: (preset: FramePreset) => void;
  onCustomModifier: (
    key: keyof Omit<FrameConfig, "id" | "name">,
    value: number,
  ) => void;
};

const SidebarContainer = styled.aside`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  background: ${({ theme }) => theme.colors.surface.elevated};
  border: 1px solid ${({ theme }) => theme.colors.border.subtle};
  box-shadow: ${({ theme }) => theme.shadows.md};
  position: sticky;
  top: 24px;
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  & + & {
    margin-top: 2rem;
  }
`;

const SectionTitle = styled.h2`
  margin: 0;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.text.tertiary};
`;

const PresetGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
`;

const PresetCard = styled.button<{ $active?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 1rem;
  width: 100%;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid
    ${({ $active, theme }) =>
      $active ? theme.colors.brand.primary : theme.colors.border.subtle};
  background: ${({ theme }) => theme.colors.surface.elevated};
  cursor: pointer;
  transition:
    transform 180ms ease,
    border-color 180ms ease;
  &:hover {
    transform: translateY(-2px);
  }
`;

const PresetAspect = styled.div<{ $ratio: number }>`
  width: 100%;
  aspect-ratio: ${({ $ratio }) => $ratio};
  border-radius: 10px;
  background: linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%);
  border: 1px solid #bfdbfe;
`;

const SegmentedContainer = styled.div`
  display: flex;
  /* Switched to 'canvas' to safely align with your design tokens */
  background: ${({ theme }) => theme.colors.surface.canvas || "#f1f5f9"};
  padding: 4px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border.subtle};
`;

const SegmentButton = styled.button<{ $active: boolean }>`
  flex: 1;
  padding: 6px 12px;
  font-size: 0.875rem;
  font-weight: 600;
  border: none;
  border-radius: 6px;
  background: ${({ $active }) => ($active ? "#ffffff" : "transparent")};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.text.primary : theme.colors.text.tertiary};
  box-shadow: ${({ $active }) =>
    $active ? "0 1px 3px rgba(0,0,0,0.1)" : "none"};
  cursor: pointer;
  transition: all 150ms ease;
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const DimensionInput = styled.input`
  width: 100%;
  padding: 0.65rem 0.75rem;
  border: 1px solid ${({ theme }) => theme.colors.border.subtle};
  border-radius: 6px;
  background: ${({ theme }) => theme.colors.surface.elevated};
  color: ${({ theme }) => theme.colors.text.primary};
  font: inherit;
`;

export default function EditorSidebar({
  zoom,
  onZoomChange,
  frameConfig,
  exportFormat,
  onFormatChange,
  optimizeForWeb,
  onOptimizationChange,
  onPresetChange,
  onCustomModifier,
  onDownload,
  onResetView,
  isReadyToDownload,
}: EditorSidebarProps) {
  const [widthDraft, setWidthDraft] = useState(String(frameConfig.width));
  const [heightDraft, setHeightDraft] = useState(String(frameConfig.height));
  const isAsymmetric = typeof frameConfig.padding !== "number";
  const displayPadding = isAsymmetric
    ? "asymmetric"
    : `${frameConfig.padding}px`;
  const minWidth =
    typeof frameConfig.padding === "number"
      ? frameConfig.padding * 2 + 1
      : frameConfig.padding.left + frameConfig.padding.right + 1;
  const minHeight =
    typeof frameConfig.padding === "number"
      ? frameConfig.padding * 2 + 1
      : frameConfig.padding.top + frameConfig.padding.bottom + 1;

  const commitDimension = (
    key: "width" | "height",
    draft: string,
    minimum: number,
    setDraft: (value: string) => void,
  ) => {
    const parsed = Number(draft);
    const dimension = Math.min(
      10000,
      Math.max(minimum, Number.isFinite(parsed) ? Math.round(parsed) : minimum),
    );
    setDraft(String(dimension));
    onCustomModifier(key, dimension);
  };

  const updateDimension = (
    key: "width" | "height",
    draft: string,
    minimum: number,
    setDraft: (value: string) => void,
  ) => {
    setDraft(draft);
    const dimension = Number(draft);
    if (draft && Number.isFinite(dimension) && dimension >= minimum) {
      onCustomModifier(key, Math.min(10000, Math.round(dimension)));
    }
  };

  const handlePresetSelection = (preset: FramePreset) => {
    if (preset === "custom") {
      setWidthDraft("1200");
      setHeightDraft("1200");
    }
    onPresetChange(preset);
  };

  return (
    <SidebarContainer>
      <Section>
        <SectionTitle>Frame Presets</SectionTitle>
        <PresetGrid>
          <PresetCard
            $active={frameConfig.id === "option1"}
            onClick={() => handlePresetSelection("option1")}
          >
            <PresetAspect $ratio={618 / 420} />
            <Label>618 × 420</Label>
          </PresetCard>
          <PresetCard
            $active={frameConfig.id === "option2"}
            onClick={() => handlePresetSelection("option2")}
          >
            <PresetAspect $ratio={1200 / 800} />
            <Label>1200 × 800</Label>
          </PresetCard>
          <PresetCard
            $active={frameConfig.id === "option3"}
            onClick={() => handlePresetSelection("option3")}
          >
            <PresetAspect $ratio={1500 / 600} />
            <Label>1500 × 600</Label>
          </PresetCard>
          <PresetCard
            $active={frameConfig.id === "custom"}
            onClick={() => handlePresetSelection("custom")}
          >
            <PresetAspect $ratio={1} />
            <Label>Custom</Label>
          </PresetCard>
        </PresetGrid>
      </Section>

      {frameConfig.id === "custom" && (
        <Section>
          <SectionTitle>Custom dimensions</SectionTitle>
          <FieldGroup>
            <Label htmlFor="custom-width">Width (px)</Label>
            <DimensionInput
              id="custom-width"
              type="number"
              min={minWidth}
              max={10000}
              step={1}
              value={widthDraft}
              onChange={(event) =>
                updateDimension(
                  "width",
                  event.target.value,
                  minWidth,
                  setWidthDraft,
                )
              }
              onBlur={() =>
                commitDimension("width", widthDraft, minWidth, setWidthDraft)
              }
            />
          </FieldGroup>
          <FieldGroup>
            <Label htmlFor="custom-height">Height (px)</Label>
            <DimensionInput
              id="custom-height"
              type="number"
              min={minHeight}
              max={10000}
              step={1}
              value={heightDraft}
              onChange={(event) =>
                updateDimension(
                  "height",
                  event.target.value,
                  minHeight,
                  setHeightDraft,
                )
              }
              onBlur={() =>
                commitDimension(
                  "height",
                  heightDraft,
                  minHeight,
                  setHeightDraft,
                )
              }
            />
          </FieldGroup>
        </Section>
      )}

      <Section>
        <SectionTitle>Image alignment</SectionTitle>
        <FieldGroup>
          <Label htmlFor="zoom-slider">Zoom ({zoom.toFixed(1)}x)</Label>
          <Slider
            id="zoom-slider"
            min={0.5}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => onZoomChange(Number(e.target.value))}
          />
        </FieldGroup>
        <Button type="button" $variant="secondary" onClick={onResetView}>
          Reset position
        </Button>
      </Section>

      <Section>
        <SectionTitle>Frame Styling</SectionTitle>
        <FieldGroup>
          <Label>Padding ({displayPadding})</Label>
          <Slider
            disabled={isAsymmetric}
            min={0}
            max={150}
            step={1}
            value={isAsymmetric ? 16 : (frameConfig.padding as number)}
            onChange={(e) =>
              onCustomModifier("padding", Number(e.target.value))
            }
          />
        </FieldGroup>
        <FieldGroup>
          <Label>Corner radius ({frameConfig.borderRadius}px)</Label>
          <Slider
            min={0}
            max={100}
            step={1}
            value={frameConfig.borderRadius}
            onChange={(e) =>
              onCustomModifier("borderRadius", Number(e.target.value))
            }
          />
        </FieldGroup>
      </Section>

      <Section>
        <SectionTitle>Export Configuration</SectionTitle>
        <FieldGroup>
          <Label>Format type</Label>
          <SegmentedContainer>
            <SegmentButton
              $active={exportFormat === "png"}
              onClick={() => onFormatChange("png")}
            >
              PNG
            </SegmentButton>
            <SegmentButton
              $active={exportFormat === "jpeg"}
              onClick={() => onFormatChange("jpeg")}
            >
              JPG
            </SegmentButton>
          </SegmentedContainer>
        </FieldGroup>

        <FieldGroup>
          <Label>Compression profile</Label>
          <SegmentedContainer>
            <SegmentButton
              $active={!optimizeForWeb}
              onClick={() => onOptimizationChange(false)}
            >
              Regular
            </SegmentButton>
            <SegmentButton
              $active={optimizeForWeb}
              onClick={() => onOptimizationChange(true)}
            >
              Web optimized
            </SegmentButton>
          </SegmentedContainer>
        </FieldGroup>

        <Button onClick={onDownload} disabled={!isReadyToDownload}>
          Export
        </Button>
      </Section>
    </SidebarContainer>
  );
}
