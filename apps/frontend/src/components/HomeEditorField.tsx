import { MAX_SECRET_LENGTH } from '@secred/shared';
import type { Editor } from '@tiptap/core';
import type { ReactNode, RefObject } from 'react';
import { MarkdownEditorToolbar } from '@/components/MarkdownEditorToolbar';
import { RichSecretEditor } from '@/components/RichSecretEditor';
import { Textarea } from '@/components/ui/textarea';

export type HomeEditorFieldProps = {
	content: string;
	onContentChange: (value: string) => void;
	rawEditing: boolean;
	onRawEditingChange: (value: boolean) => void;
	richEditor: Editor | null;
	onRichEditor: (editor: Editor | null) => void;
	textareaRef: RefObject<HTMLTextAreaElement | null>;
	t: (key: string) => string;
	footer?: ReactNode;
};

export function HomeEditorField({
	content,
	onContentChange,
	rawEditing,
	onRawEditingChange,
	richEditor,
	onRichEditor,
	textareaRef,
	t,
	footer,
}: HomeEditorFieldProps) {
	return (
		<fieldset className="compose-editor">
			<legend className="sr-only">{t('home.form.editor_legend')}</legend>
			<div className="compose-editor-heading">
				<h2 id="message-heading">{t('home.form.editor_legend')}</h2>
				{/* biome-ignore lint/a11y/useSemanticElements: visually grouped toggle buttons */}
				<div
					className="compose-modes"
					role="group"
					aria-label={t('home.form.editor_mode_label')}
				>
					<button
						type="button"
						aria-pressed={!rawEditing}
						onClick={() => onRawEditingChange(false)}
					>
						{t('home.form.mode_visual')}
					</button>
					<button
						type="button"
						aria-pressed={rawEditing}
						onClick={() => onRawEditingChange(true)}
					>
						{t('home.form.mode_plain')}
					</button>
				</div>
			</div>
			<MarkdownEditorToolbar
				embedded
				textareaRef={textareaRef}
				richEditor={richEditor}
				variant={rawEditing ? 'markdown' : 'rich'}
				value={content}
				onChange={onContentChange}
				maxLength={MAX_SECRET_LENGTH}
			/>
			{rawEditing ? (
				<Textarea
					ref={textareaRef}
					id="secret-body"
					maxLength={MAX_SECRET_LENGTH}
					className="min-h-0 flex-1 resize-none rounded-none border-0 bg-transparent px-4 py-4 shadow-none focus-visible:-outline-offset-2 md:px-5 md:py-5"
					aria-labelledby="message-heading"
					placeholder={t('home.form.insert')}
					autoCorrect="off"
					value={content}
					onChange={(event) => onContentChange(event.target.value)}
				/>
			) : (
				<RichSecretEditor
					value={content}
					labelledBy="message-heading"
					onChange={onContentChange}
					placeholder={t('home.form.insert')}
					maxLength={MAX_SECRET_LENGTH}
					onEditor={onRichEditor}
				/>
			)}
			{footer}
		</fieldset>
	);
}
