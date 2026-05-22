/**
 * frontend/src/components/Phrase.jsx
 */

import { useContext } from 'react'
import { useTranslation } from "react-i18next";
import { UserContext } from '../contexts'
import { TextArea } from './TextArea'
import { Markdownable } from './Markdownable';


export const Phrase = ({ _id, text, hint, db, saving }) => {
  const { t } = useTranslation();
  const {
    editPhrase,
    updatePhrase,
    tabNextOnEnter,
    scrollIntoView
  } = useContext(UserContext)


  function onChange({target}) {
    const { name, value } = target
    editPhrase({ name, _id, value })
  }


  function onKeyDown(event) {
    if (( event.key === "Enter" && !event.shiftKey)
       || event.key === "Tab"
       ) {
        return tabNextOnEnter(event)
        }
  }


  function saveOnBlur({ target, relatedTarget }) {
    const phrase = target.closest(".phrase")
    if (!phrase || phrase.contains(relatedTarget)) {
      // The current focus is in the same div.phrase
      return
    }

    // Only save if the phrase has changed since the last save
    if (text !== db.text || hint !== db.hint) {
      checkForUpdate()
    }
  }


  const checkForUpdate = () => {
    if (!(text.trim())) {
      // Can't save a phrase with no text; restore db version
      return onChange({target: {name: "text", value: db.text}})
      // TODO: Show flash to indicate that text has been restored
    }

    updatePhrase(_id)
  }


  const textClass = (text === db.text)
    ? null
    : "altered"

  // const hintClass = (hint === db.hint)
  //   ? null
  //   : (text)
  //     ? "altered" // light red? if text and unsaved hint?
  //     : "hinted"  // grey if hint but no text

  const hintClass = (hint === db.hint)
    ? "hint"
    : (text)
      ? "hint altered" // light red? if text and unsaved hint?
      : "hint hinted"  // grey if hint but no text

  const buttonClass = (saving)
    ? "saving"
    : (textClass || (text && hint !== db.hint))
      ? "altered"   // only if text exists and is altered
      : (text)
        ? "saved" // text is like db, but hint may be missing
        : ""      // empty text


  const sharedProps = {
    onChange,
    onKeyDown: tabNextOnEnter,
    onFocus: scrollIntoView,
    spellCheck: false
  }


  const placeholder = {
    text: t("placeholder.text"),
    hint: t("placeholder.hint")
  }


  const buttonText = (buttonClass === "saved") ? "🟢" : ""


  return (
    <div
      className="phrase"
      onBlur={saveOnBlur}
    >
      <div className="number" >
        <span></span>
      </div>
      <div className="desk">
        <TextArea
          name="text"
          text={text}
          className={textClass}
          placeholder={placeholder.text}
          { ...sharedProps }
        />
        <Markdownable
          hint={hint}
          editable={true}
          className={hintClass}
          placeholder={placeholder.hint}
          { ...sharedProps }
        />
      </div>
      <div
        className="button"
      >
        <button
          className={buttonClass}
          onClick={checkForUpdate}
        >
          {buttonText}
        </button>
      </div>
    </div>
  )
}