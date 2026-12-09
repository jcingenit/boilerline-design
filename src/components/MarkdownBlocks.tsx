import React from "react";

type Block =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "embed"; src: string; title: string };

const BULLET = /^[-*]\s+/;
const SPEC_ITEM = /^[A-Za-z][^:*]{1,32}:\s+\S/;

/** Turns the simplified markdown used in project files into renderable blocks. */
export function parseBlocks(content: string): Block[] {
  const blocks: Block[] = [];

  for (const raw of content.split("\n")) {
    const line = raw.trim();
    if (!line || line === "---") continue;

    if (line.startsWith("### ")) {
      blocks.push({ kind: "heading", text: line.slice(4).trim() });
    } else if (line.startsWith("<iframe")) {
      const src = line.match(/src="([^"]+)"/)?.[1];
      if (src) blocks.push({ kind: "embed", src, title: "Interactive 3D floor plan" });
    } else if (BULLET.test(line)) {
      const item = line.replace(BULLET, "").trim();
      const last = blocks[blocks.length - 1];
      if (last?.kind === "list") last.items.push(item);
      else blocks.push({ kind: "list", items: [item] });
    } else {
      blocks.push({ kind: "paragraph", text: line });
    }
  }

  return blocks;
}

/** Renders **bold** text and bare URLs. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        if (/^https?:\/\//.test(part)) {
          return (
            <a key={i} href={part} target="_blank" rel="noopener noreferrer">
              {part.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            </a>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
}

export function MarkdownBlocks({ content }: { content: string }) {
  const blocks = parseBlocks(content);

  return (
    <div className="copy">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case "heading":
            return <h3 key={i}>{block.text}</h3>;

          case "embed":
            return (
              <div key={i} className="embed">
                <iframe
                  src={block.src}
                  title={block.title}
                  loading="lazy"
                  allow="xr-spatial-tracking; gyroscope; accelerometer"
                  allowFullScreen
                />
              </div>
            );

          case "list": {
            // "Label: value" lists read better as a specification table.
            if (block.items.every((item) => SPEC_ITEM.test(item))) {
              return (
                <dl key={i} className="spec-list">
                  {block.items.map((item, j) => {
                    const at = item.indexOf(":");
                    return (
                      <div key={j}>
                        <dt>{item.slice(0, at)}</dt>
                        <dd>{item.slice(at + 1).trim()}</dd>
                      </div>
                    );
                  })}
                </dl>
              );
            }
            return (
              <ul key={i} className="bullets">
                {block.items.map((item, j) => (
                  <li key={j}>
                    <Inline text={item} />
                  </li>
                ))}
              </ul>
            );
          }

          default:
            return (
              <p key={i} className={block.text.startsWith("©") ? "fineprint" : undefined}>
                <Inline text={block.text} />
              </p>
            );
        }
      })}
    </div>
  );
}
