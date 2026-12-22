import { useRef, useEffect } from "react";
import { TriangleAlert, X } from "lucide-react";
import { type Show, clock, dates } from "./planner";
export function Conflict({
  show,
  others,
  close,
  swap,
}: {
  show: Show;
  others: Show[];
  close: () => void;
  swap: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog aria-labelledby="modal-title" ref={ref} onCancel={close}>
      <TriangleAlert color="#ffc069" />
      <h2 id="modal-title">Trùng giờ biểu diễn</h2>
      <p>
        Thêm{" "}
        <strong>
          {show.artist} ({clock(show.start)} – {clock(show.end)})
        </strong>{" "}
        sẽ bỏ các suất sau khỏi lịch ngày {dates[show.day]}.
      </p>
      {others.map((x) => (
        <p key={x.id}>
          {x.artist} · {clock(x.start)} – {clock(x.end)}
        </p>
      ))}
      <footer>
        <button onClick={close}>Giữ lịch cũ</button>
        <button className="accent" onClick={swap}>
          Thay thế
        </button>
      </footer>
    </dialog>
  );
}
export function Modal({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog aria-labelledby="modal-title" ref={ref} onCancel={close}>
      <button className="close" aria-label="Đóng" onClick={close}>
        <X />
      </button>
      {children}
    </dialog>
  );
}
