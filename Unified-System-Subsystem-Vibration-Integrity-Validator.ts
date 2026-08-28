// Unified-System-Subsystem-Vibration-Integrity-Validator.ts
// SAIA-Class 300 — deterministic subsystem vibration integrity validator.

export interface VibrationPacket {
  packetId: string;
  engineId: string;
  subsystemId: string;
  vibrationMetrics: Record<string, number>;
  timestampIso: string;
}

export type VibrationStatus =
  | "VIBRATION_STABLE"
  | "VIBRATION_ELEVATED"
  | "VIBRATION_CRITICAL"
  | "INVALID_METRICS"
  | "TIMESTAMP_ERROR";

export interface VibrationRuling {
  rulingId: string;
  packetId: string;
  status: VibrationStatus;
  details: string;
  issuedAtIso: string;
  issuedByEngineId: string;
}

export interface VibrationValidatorConfig {
  engineId: string;
  elevatedThreshold: number;
  criticalThreshold: number;
}

export class UnifiedSystemSubsystemVibrationIntegrityValidator {
  private readonly config: VibrationValidatorConfig;

  constructor(config: VibrationValidatorConfig) {
    this.config = config;
  }

  public evaluate(packet: VibrationPacket): VibrationRuling {
    const status = this.resolveStatus(packet);

    return {
      rulingId: this.generateRulingId(packet),
      packetId: packet.packetId,
      status,
      details: this.describe(status),
      issuedAtIso: new Date().toISOString(),
      issuedByEngineId: this.config.engineId,
    };
  }

  private resolveStatus(packet: VibrationPacket): VibrationStatus {
    if (!packet.timestampIso) return "TIMESTAMP_ERROR";

    if (!packet.vibrationMetrics || Object.keys(packet.vibrationMetrics).length === 0) {
      return "INVALID_METRICS";
    }

    const score = this.computeVibrationScore(packet.vibrationMetrics);

    if (score < this.config.elevatedThreshold) return "VIBRATION_STABLE";
    if (score < this.config.criticalThreshold) return "VIBRATION_ELEVATED";
    return "VIBRATION_CRITICAL";
  }

  private computeVibrationScore(metrics: Record<string, number>): number {
    const values = Object.values(metrics);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    return avg;
  }

  private describe(status: VibrationStatus): string {
    switch (status) {
      case "VIBRATION_STABLE":
        return "Subsystem vibration levels stable.";
      case "VIBRATION_ELEVATED":
        return "Subsystem vibration elevated; monitor for instability.";
      case "VIBRATION_CRITICAL":
        return "Critical vibration detected; destabilization risk.";
      case "INVALID_METRICS":
        return "Vibration metrics missing or invalid.";
      case "TIMESTAMP_ERROR":
        return "Missing or invalid timestamp.";
    }
  }

  private generateRulingId(packet: VibrationPacket): string {
    return `VIBRATION-${this.config.engineId}-${packet.packetId}-${Date.now()}`;
  }
}

export const DEFAULT_VIBRATION_VALIDATOR_CONFIG: VibrationValidatorConfig = {
  engineId: "Unified-System-Subsystem-Vibration-Integrity-Validator-Class-300",
  elevatedThreshold: 30,
  criticalThreshold: 65,
};
