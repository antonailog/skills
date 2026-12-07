// 来源：https://uipolish.com/docs/response-actions （UI Polish，cortez/uipolish，MIT）
// 移植：ui/ 下照 registry 原样搬（CSS Modules：response-actions、button、icons、tooltip、kbd、text-morph、text），只改了：
// tokens.css 收窄到 .uipolish-message-feedback（Demo 根，不挂 :root，深色跟 html.dark）；@property 变量和 keyframes 加 id 前缀；
// Demo 照原作文档页预览 ResponseActionsPreview（「Under a reply」+ 「Sent to the server」日志），外层套文档页的灰底舞台。
import { useState } from "react";
import { ResponseActions, type Rating } from "./ui/response-actions/response-actions";
import styles from "./demo.module.css";
import "./tokens.css";

const REPLY =
  "Your seats for Saturday supper are confirmed: a table for 4 at 14 Alder Lane, from 7:30 p.m. Maya sends the menu on Thursday, and you can change your party size until Friday at noon.";

export default function Demo() {
  const [rating, setRating] = useState<Rating>(null);
  const [log, setLog] = useState("Nothing sent yet.");

  return (
    // data-theme：原作的 Tooltip 会 portal 进最近的 [data-theme]，这样浮层还在 tokens 作用域里
    <div className={`uipolish-message-feedback ${styles.root}`} data-theme="uipolish-message-feedback">
      <div className={styles.stage}>
        <div className={styles.stack}>
          <section className={styles.group}>
            <h2 className={styles.heading}>Under a reply</h2>
            <div className={styles.thread}>
              <article className={styles.reply}>
                <p className={styles.text}>{REPLY}</p>
                <ResponseActions
                  text={REPLY}
                  rating={rating}
                  onRate={(r) => {
                    setRating(r);
                    setLog(r ? `Rated ${r === "up" ? "good" : "bad"}.` : "Rating cleared.");
                  }}
                  onComment={(c) => setLog(`Rated bad, with “${c}”.`)}
                  onRetry={() => setLog("Asked for a new reply.")}
                />
              </article>
              <p className={styles.user}>Can I bring one more guest?</p>
            </div>
            <p className={styles.note}>
              <span className={styles.logLabel}>Sent to the server:</span> {log}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
