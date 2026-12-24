import { Fragment } from "react";

// แปลง \n ในข้อความเป็นการขึ้นบรรทัดใหม่
export default function Lines({ text }) {
  return text.split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
}
