import { useTranslations } from "next-intl";
import type { Trailer } from "@/entities/movie";
import { CloseIcon } from "@/shared/icons";
import styles from "./TrailerDialog.module.scss";

interface TrailerDialogProps {
  trailer: Trailer;
  onClose: () => void;
}

/** Open while it is rendered. The browser handles Escape and the focus. */
export function TrailerDialog({ trailer, onClose }: TrailerDialogProps) {
  const t = useTranslations("Movie");

  return (
    <dialog
      ref={(dialog) => dialog?.showModal()}
      aria-label={trailer.name}
      className={styles.dialog}
      onClose={onClose}
      onClick={({ target, currentTarget }) => {
        // The dialog itself is the target only outside its content.
        if (target === currentTarget) currentTarget.close();
      }}
    >
      <div className={styles.header}>
        <p className={styles.name}>{trailer.name}</p>
        <form method="dialog">
          <button aria-label={t("closeTrailer")} className={styles.close}>
            <CloseIcon />
          </button>
        </form>
      </div>
      <iframe
        className={styles.video}
        src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1`}
        title={trailer.name}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    </dialog>
  );
}
