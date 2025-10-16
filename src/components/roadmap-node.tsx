'use client';

import { memo, type FC } from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';

import {
  BaseNode,
  BaseNodeContent,
  BaseNodeFooter,
  BaseNodeHeader,
  BaseNodeHeaderTitle,
} from '@/components/base-node';

export type RoadmapNodeData = {
  label: string;
  summary: string;
  details: string[];
  onOpen?: () => void;
};

export type RoadmapNodeType = Node<RoadmapNodeData, 'roadmap'>;

const RoadmapNodeComponent: FC<NodeProps<RoadmapNodeType>> = ({ data }) => {
  return (
    <BaseNode className="w-[300px] cursor-pointer border border-primary/40 bg-primary/15 backdrop-blur-sm shadow-md transition hover:border-primary/60 hover:shadow-lg">
      <Handle position={Position.Top} type="target" className="!h-2 !w-2" />
      <BaseNodeHeader>
        <BaseNodeHeaderTitle className="text-base font-semibold text-primary">
          {data.label}
        </BaseNodeHeaderTitle>
      </BaseNodeHeader>
      <BaseNodeContent className="gap-y-2 text-sm text-foreground/80">
        <p>{data.summary}</p>
      </BaseNodeContent>
      <BaseNodeFooter className="items-start border-t border-primary/20 bg-primary/5 text-xs uppercase tracking-[0.2em] text-primary">
        Click to view details
      </BaseNodeFooter>
      <Handle position={Position.Bottom} type="source" className="!h-2 !w-2" />
    </BaseNode>
  );
};

export const RoadmapNode = memo(RoadmapNodeComponent);

RoadmapNode.displayName = 'RoadmapNode';
