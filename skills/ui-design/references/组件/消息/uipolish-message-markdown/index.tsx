// 来源：https://uipolish.com/docs/markdown （UI Polish，cortez/uipolish，MIT）
// 移植：ui/ 下照 registry 原样搬（CSS Modules：markdown + parse 自写解析器、code-block + tokenize 高亮、animated-size、button、checkbox、text-morph、text），只改了：
// tokens.css 收窄到 .uipolish-message-markdown（Demo 根，不挂 :root，深色跟 html.dark）；@property 变量和 keyframes 加 id 前缀；text-morph 的 findLastIndex 改成倒序循环（工程 lib 是 ES2022）。
// Demo 照原作文档页预览 MarkdownPreview：「Streaming」一段按原作的步长和间隔流式喂字（带 Replay 和占位 ghost），「Everything it renders」一段全量语法；
// 加了一处：站内相对链接点了不跳转（候选页不是原站），外链照原作新开页。
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Markdown } from "./ui/markdown/markdown";
import { Button } from "./ui/button/button";
import styles from "./demo.module.css";
import "./tokens.css";

const PROMPT = "Our checkout page gets slow under load. Should we cache the product API?";

const REPLY = `## Cache the reads, not the cart

Yes, but only the parts that are the same for everyone. Product details and prices change a few times a day; stock and the cart change every second.

1. **Product pages**: cache for 5 minutes and revalidate in the background.
2. **Prices**: cache for 60 seconds, and purge the key when a price is edited.
3. **Stock and cart**: never cache. Read them fresh on every request.
   - Show stock as \`In stock\` or \`Low\`, not an exact count, so a stale page can't promise a unit you don't have.

| Data | TTL | Invalidate on |
|---|---:|---|
| Product details | 300 s | Product edit |
| Prices | 60 s | Price change |
| Stock | 0 | Never cached |

Wrap the fetch so every route caches the same way:

\`\`\`ts
export async function getProduct(id: string) {
  const key = \`product:\${id}\`;
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit) as Product;

  const product = await db.product.findUnique({ where: { id } });
  await redis.set(key, JSON.stringify(product), "EX", 300);
  return product;
}
\`\`\`

> A cache you can't purge is a bug you can't fix. Wire the purge before you ship the TTL.

Start with prices: they're read on every page and cost the most to compute.`;

const EVERYTHING = `# Heading one
## Heading two
### Heading three
#### Heading four

Plain text with **bold**, *italic*, ***both***, ~~struck~~ and \`inline code\`. A [relative link](/docs/code-block), an [external one](https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching) and a bare URL: https://uipolish.com/docs.
A single line break stays a line break.

HTML shows as written: <script>alert("hi")</script> <b>not bold</b>. Escaped \\*stars\\* stay stars, and snake_case_names stay whole. [A javascript: link](javascript:alert(1)) keeps only its words.

- A bullet
- Another, with a nested list
  - Nested once
    - Nested twice
- Back at the top

3. Numbered from three
4. And four

- [x] Write the cache wrapper
- [ ] Add purge on price edit
- [ ] Load test checkout

> A quote, with **emphasis** inside.
>
> And a second paragraph.

---

| Column | Aligned left | Centered | Right |
|:---|:---|:---:|---:|
| A table that's wider than the bubble | scrolls sideways inside its own box | instead of | 1,024 |
| \`code\` in a cell | [a link](https://example.com) | **bold** | 12 |

\`\`\`sh
npx shadcn@latest add https://uipolish.com/r/markdown.json
\`\`\``;

// 候选页里站内相对链接没有目标页，拦下不跳
function stayOnPage(e: MouseEvent) {
  const a = (e.target as HTMLElement).closest("a");
  const href = a?.getAttribute("href");
  if (href && !/^[a-z][a-z0-9+.-]*:/i.test(href)) e.preventDefault();
}

export default function Demo() {
  const [run, setRun] = useState(0);
  const [text, setText] = useState("");
  const [streaming, setStreaming] = useState(true);
  const timers = useRef<number[]>([]);

  // 原作的喂字节奏：600ms 后开始，每次多 2 + (7n mod 5) 个字符，间隔 24 + (13n mod 40) ms
  useEffect(() => {
    let n = 0;
    const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
    const tick = () => {
      if (n >= REPLY.length) {
        setStreaming(false);
        return;
      }
      n = Math.min(REPLY.length, n + 2 + ((7 * n) % 5));
      setText(REPLY.slice(0, n));
      later(tick, 24 + ((13 * n) % 40));
    };
    later(tick, 600);
    return () => timers.current.forEach(clearTimeout);
  }, [run]);

  function replay() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setText("");
    setStreaming(true);
    setRun((r) => r + 1);
  }

  return (
    <div className={`uipolish-message-markdown ${styles.root}`} data-theme="uipolish-message-markdown" onClickCapture={stayOnPage}>
      <div className={styles.stage}>
        <div className={styles.stack}>
          <section className={styles.group}>
            <div className={styles.head}>
              <h2 className={styles.label}>Streaming</h2>
              <Button variant="secondary" onClick={replay}>
                Replay
              </Button>
            </div>
            <div className={styles.reserve}>
              <div className={`${styles.message} ${styles.ghost}`} aria-hidden="true" inert>
                <p className={styles.prompt}>{PROMPT}</p>
                <Markdown source={REPLY} />
              </div>
              <div className={styles.message}>
                <p className={styles.prompt}>{PROMPT}</p>
                <Markdown source={text} streaming={streaming} />
              </div>
            </div>
          </section>
          <section className={styles.group}>
            <h2 className={styles.label}>Everything it renders</h2>
            <div className={styles.message}>
              <Markdown source={EVERYTHING} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
