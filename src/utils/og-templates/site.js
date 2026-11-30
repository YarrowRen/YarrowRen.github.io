import satori from "satori";
import { SITE } from "@/config";
import { YARROW_MARK } from "@/components/icons/registry";
import loadLocalFonts from "../loadGoogleFont";

export default async () =>
  satori(
    {
      type: "div",
      props: {
        style: {
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 1200,
          height: 630,
          padding: "64px 78px",
          color: "#181c22",
          background: "#f8f7f3",
        },
        children: [
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                alignItems: "center",
                gap: 12,
                paddingBottom: 22,
                borderBottom: "1px solid #b8bdc6",
                fontSize: 24,
              },
              children: [
                {
                  type: "svg",
                  props: {
                    width: 42,
                    height: 42,
                    viewBox: "0 0 24 24",
                    children: [
                      {
                        type: "path",
                        props: {
                          d: YARROW_MARK,
                          stroke: "#2147b0",
                          strokeWidth: 1.5,
                          strokeLinecap: "round",
                          strokeLinejoin: "round",
                          fill: "none",
                        },
                      },
                      {
                        type: "circle",
                        props: { cx: 12, cy: 20, r: 1.25, fill: "#c78b1e" },
                      },
                    ],
                  },
                },
                SITE.brand,
              ],
            },
          },
          {
            type: "div",
            props: { style: { fontSize: 66 }, children: "Boyu (Yarrow) Ren" },
          },
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                justifyContent: "space-between",
                gap: 24,
                paddingTop: 22,
                borderTop: "1px solid #b8bdc6",
                fontSize: 23,
                color: "#525864",
              },
              children: [
                { type: "span", props: { children: "NLP · RAG · LLM Agents" } },
                {
                  type: "span",
                  props: { children: new URL(SITE.website).hostname },
                },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: await loadLocalFonts(),
    }
  );
