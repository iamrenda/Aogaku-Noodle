import { useEffect, useState } from "react";
import CourseSelector from "../components/CourseSelector";
import MajorPicker from "../components/MajorPicker";
import { FEEDBACK_FORM_URL } from "../const/feedbackUrl";
import useCourses from "../hooks/useCourses";
import useCourseSelection from "../hooks/useCourseSelection";
import useMajor from "../hooks/useMajor";

export default function Settings() {
  const { major, selectMajor } = useMajor();
  const { error, isRefreshing, refreshSyllabuses } = useCourses();
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const selection = useCourseSelection();
  const included = new Set(selection.includedIds);
  const allCount = selection.allCourses?.length ?? 0;
  const includedCount = (selection.allCourses ?? []).filter((c) => included.has(c.id)).length;
  const { searchAddedSyllabuses } = selection;

  // Runs when the popup closes, and when the tab is left with the popup open
  useEffect(() => {
    if (!isSelectorOpen) return;
    return () => {
      searchAddedSyllabuses();
    };
  }, [isSelectorOpen, searchAddedSyllabuses]);

  const deleteData = async () => {
    if (
      !window.confirm(
        "保存されているデータ（講義・課題・学科）をすべて削除しますか？この操作は元に戻せません。",
      )
    )
      return;
    await chrome.storage.local.clear();
    window.alert("保存データを削除しました。");
  };

  return (
    <div className="flex min-h-[calc(100vh-80px)] flex-col bg-white px-4 pt-2 pb-6">
      <section>
        <h2 className="m-0 border-b border-rule pb-1.5 text-[15px] font-bold text-ink">学科設定</h2>
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className={`text-[14px] ${major ? "font-bold text-ink" : "text-ink-soft"}`}>
            {major ?? "未選択"}
          </span>
          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            disabled={isRefreshing}
            className="cursor-pointer rounded-lg border border-brand bg-brand px-3 py-1.5 text-[13px] font-bold text-white transition-colors hover:bg-white hover:text-brand disabled:cursor-not-allowed disabled:opacity-60"
          >
            選択する
          </button>
        </div>
        <p className="m-0 mt-2 text-[13px] text-ink-soft">シラバス検索に使用されます。</p>
        {error && (
          <p className="m-0 mt-2 text-[13px] text-alert">
            {error === "not-on-moodle"
              ? "講義を取得するにはMoodleを開いてから、もう一度学科を選択してください。"
              : "講義を取得できませんでした。Moodleにログインしているか確認してください。"}
          </p>
        )}
      </section>

      <section className="mt-8">
        <h2 className="m-0 border-b border-rule pb-1.5 text-[15px] font-bold text-ink">
          使用する講義
        </h2>
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-[14px] font-bold text-ink">
            {allCount > 0 ? `${includedCount} / ${allCount}件を使用中` : "講義がありません"}
          </span>
          <button
            type="button"
            onClick={() => setIsSelectorOpen(true)}
            className="cursor-pointer rounded-lg border border-brand bg-brand px-3 py-1.5 text-[13px] font-bold text-white transition-colors hover:bg-white hover:text-brand"
          >
            選択する
          </button>
        </div>
        <p className="m-0 mt-2 text-[13px] text-ink-soft">
          選んだ講義が講義タブに表示され、課題の取得対象になります。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="m-0 border-b border-rule pb-1.5 text-[15px] font-bold text-ink">
          フィードバック
        </h2>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="m-0 text-[13px] text-ink-soft">
            アイデア・要望・バグ報告をお寄せください。
          </p>
          <a
            href={FEEDBACK_FORM_URL}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 rounded-lg border border-brand bg-brand px-3 py-1.5 text-[13px] font-bold text-white no-underline transition-colors hover:bg-white hover:text-brand"
          >
            フォームを開く
          </a>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="m-0 border-b border-rule pb-1.5 text-[15px] font-bold text-alert">
          データの削除
        </h2>
        <p className="m-0 mt-3 text-[13px] text-ink-soft">
          この拡張機能が保存した講義・課題・学科のデータをすべて削除します。
        </p>
        <button
          type="button"
          onClick={deleteData}
          className="mt-3 rounded-lg border border-alert bg-alert px-3 py-1.5 text-[13px] font-bold text-white transition-colors hover:bg-white hover:text-alert"
        >
          保存データを削除
        </button>
      </section>

      <p className="m-0 mt-auto pt-8 text-center text-xs text-ink-soft">
        この拡張機能は非公式です。@iamrenda が制作しました。
      </p>

      {isSelectorOpen && (
        <CourseSelector
          courses={selection.allCourses ?? []}
          included={included}
          onToggle={selection.toggle}
          onClose={() => setIsSelectorOpen(false)}
          onRefresh={selection.refreshAll}
          isRefreshing={selection.isRefreshing}
          error={selection.error}
        />
      )}

      {isPickerOpen && (
        <MajorPicker
          selected={major ?? null}
          onSelect={async (label) => {
            setIsPickerOpen(false);
            // Re-running the search for the same major would wipe the syllabuses the user chose
            if (label === major) return;
            await selectMajor(label);
            await refreshSyllabuses();
          }}
          onClose={() => setIsPickerOpen(false)}
        />
      )}
    </div>
  );
}
