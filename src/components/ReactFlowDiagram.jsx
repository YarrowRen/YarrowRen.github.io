import { useEffect, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
} from "reactflow";
import "reactflow/dist/style.css";
import "../styles/CustomNode.css";
import yaml from "js-yaml";
import { MAX_DESC_LENGTH } from "../config/nodeConfig";

// ------------------------
// 自定义节点组件
// ------------------------
function CustomNode({ data }) {
  const shortDesc =
    data.desc?.length > MAX_DESC_LENGTH
      ? data.desc.slice(0, MAX_DESC_LENGTH) + "..."
      : data.desc;

  const hasModel = data.modelName;
  const hasParams =
    Array.isArray(data.parameters) && data.parameters.length > 0;

  return (
    <div className="custom-node" data-node-kind={data.type}>
      <strong className="custom-node-title">{data.title || "Unnamed"}</strong>
      <div className="custom-node-type">
        <em>Type: {data.type}</em>
      </div>

      {shortDesc && <div className="custom-node-desc">{shortDesc}</div>}

      {hasModel && (
        <div className="custom-node-model">Model: {data.modelName}</div>
      )}

      {hasParams && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            marginBottom: 8,
          }}
        >
          {data.parameters.map(param => {
            const name = typeof param === "object" ? param.key : param;
            const value = typeof param === "object" ? param.value : undefined;

            return (
              <div className="custom-node-tag" key={name}>
                <span
                  style={{
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {name?.toUpperCase()}
                </span>
                {value != null && (
                  <span className="custom-node-tag-value">{String(value)}</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes = {
  customNode: CustomNode,
};

// ------------------------
// 主组件
// ------------------------
export default function ReactFlowDiagram() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const [loadError, setLoadError] = useState(false);
  const yamlFilePath = "/assets/DeepResearch.yml";

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("astro:before-swap", () => controller.abort(), {
      once: true,
      signal,
    });

    async function fetchAndParseYAML() {
      try {
        const response = await fetch(yamlFilePath, { signal });
        if (!response.ok) throw new Error("Workflow request failed");
        const yamlText = await response.text();
        if (signal.aborted) return;
        const parsed = yaml.load(yamlText);

        const graph = parsed?.workflow?.graph;
        if (
          !graph ||
          !Array.isArray(graph.nodes) ||
          !Array.isArray(graph.edges)
        ) {
          throw new Error("Invalid or missing graph structure");
        }

        function extractTextFromTree(node) {
          let texts = [];
          if (Array.isArray(node)) {
            node.forEach(n => texts.push(...extractTextFromTree(n)));
          } else if (typeof node === "object" && node !== null) {
            if (typeof node.text === "string") {
              texts.push(node.text.trim());
            }
            Object.values(node).forEach(child => {
              texts.push(...extractTextFromTree(child));
            });
          }
          return texts;
        }

        const convertedNodes = graph.nodes.map(node => {
          const rawData = node.data ?? {};
          const type = rawData.type ?? node.type ?? "unknown";
          let title = rawData.title ?? "Unnamed";
          let desc = rawData.desc ?? "";

          if (node.type === "custom-note" || type === "custom-note") {
            try {
              const noteJson = JSON.parse(rawData.text || "{}");
              const textItems = extractTextFromTree(
                noteJson?.root?.children || []
              );
              desc = textItems.join("\n");
              title = textItems[0]?.slice(0, 20) || "笔记";
            } catch {
              desc = "[无法解析笔记内容]";
            }
          }

          const variables = rawData.variables || [];
          const paramPairs = variables.map(v => ({
            key: v.variable || v.label || "",
            value: undefined,
          }));

          const modelName = type === "llm" ? rawData?.model?.name || "" : "";

          if (type === "tool") {
            const toolConf = rawData?.tool_configurations || {};
            Object.entries(toolConf || {}).forEach(([k, v]) => {
              paramPairs.push({ key: k, value: v });
            });
          }

          const nodeId = String(node.id);

          return {
            id: nodeId,
            type: "customNode",
            position: node.position || { x: 0, y: 0 },
            data: {
              title,
              type,
              desc,
              width: node.width,
              height: node.height,
              modelName,
              parameters: paramPairs,
            },
          };
        });

        const convertedEdges = graph.edges.map(edge => ({
          id: String(edge.id),
          source: String(edge.source),
          target: String(edge.target),
          type: "bezier",
          style: {
            stroke: "var(--ink-secondary)",
            strokeWidth: 2,
            strokeDasharray: "6 4",
          },
        }));

        setNodes(convertedNodes);
        setEdges(convertedEdges);
      } catch {
        if (!signal.aborted) setLoadError(true);
      }
    }

    void fetchAndParseYAML();
    return () => controller.abort();
  }, []);

  if (loadError)
    return (
      <p className="workflow-unavailable" role="status">
        Workflow data is unavailable.
      </p>
    );

  return (
    <div className="workflow-diagram">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
      >
        <Controls />
        <MiniMap
          nodeColor="var(--bg-elevated)"
          nodeStrokeColor="var(--accent-primary)"
          maskColor="var(--accent-primary-soft)"
          nodeStrokeWidth={2}
        />
        <Background color="var(--border-strong)" />
      </ReactFlow>
    </div>
  );
}
