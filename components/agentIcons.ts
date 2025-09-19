import React from 'react';
import {
    AnalystIcon,
    PMIcon,
    UXIcon,
    ArchitectIcon,
    POIcon,
    DevIcon,
    QAIcon,
    OrchestratorIcon,
} from './IconComponents';

interface IconProps {
  className?: string;
}

export const AGENT_ICONS: { [key: string]: React.ComponentType<IconProps> } = {
  analyst: AnalystIcon,
  pm: PMIcon,
  ux: UXIcon,
  architect: ArchitectIcon,
  po: POIcon,
  dev: DevIcon,
  qa: QAIcon,
  orchestrator: OrchestratorIcon,
};
