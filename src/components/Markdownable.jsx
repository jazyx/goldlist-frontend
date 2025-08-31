/**
 * src/components/Markdownable.jsx
 */


import { useState, useRef } from 'react'
import Markdown from 'react-markdown'

const LINK_START = /(?<=\[\w+\]\()([^)]+)$/ // detect start of link
const GET_PROTOCOL = /^((.+)(:\/?|\/)\/)/
const CHECK_PROTOCOL = /^((https?|ircs?|mailto|xmpp):\/\/)/
const GET_LINK = /([^)\n]+)\)/
const FIND_LINKS = /(?<=\[\w+\]\()([^)]+)(?=\))/gid



export const Markdownable = ({
  hint,
  editable,
  className,
  action,
}) => {
  const [ hasFocus, setHasFocus ] = useState(false)
  // const hintRef = useRef()
  // const hint = useRef.current
  

  const treatFocus = ({ type }) => {
    setHasFocus(type === "focus")
  }



  const onChange = ({ target, clientX: x, clientY: y }) => {
    const { value } = target
    action(value)
  }


  /**
   * Shows the pointer cursor if the Alt-key is pressed while
   * hovering over a `<u>` simili-anchore element in the `<p>` 
   * beneath the text area. 
   */
  const reactToLinks = ({ target, clientX, clientY, altKey }) => {
    const isOverLink = (altKey)
      ? (() => {
          const parent = target.closest(".hint")
          const links = Array.from(parent.querySelectorAll("u"))
          const rects = links.map( u => u.getBoundingClientRect() )
          return rects.some( rect => (
               rect.top <= clientY
            && rect.left <= clientX
            && rect.right >= clientX
            && rect.bottom >= clientY
          ))
        })()
      : false

    target.style.cursor = (isOverLink)
      ? "pointer"
      : "default"
  }


  const showLinks = hint => {
    const matches = []
    let match
    let lastIndex = 0
    while (match = FIND_LINKS.exec(hint)) {
      const { index } = match
      const non = hint.substring(lastIndex, index)
      const link = match[0]
      const isLink = !!validLink(link)
      matches.push([ non, false ])
      matches.push([ link, isLink ])
      lastIndex = FIND_LINKS.lastIndex
    }
    matches.push([ hint.substring(lastIndex), false ])

    const elements = matches.map(([ text, isLink ], index) => (
      isLink
        ? <u key={index}>{text}</u>
        : <span key={index}>{text}</span>
    ))

    return <p>{elements}</p>
  }


  const validLink = link => {
    // Check that the link contains a safe protocol or is a
    // relative path, such as `/`. Allows links with `/` or `//`
    // at the beginning, but not `//` in the middle.
    if (link) {
      const check = GET_PROTOCOL.exec(link)
      const isValid = (check) 
        ? (CHECK_PROTOCOL.test(check[1]))
        : true // no protocol was found (so we'll take a chance)

      if (isValid) {
        return link
      }
    }
  }


  /**
   * Treats an Alt-click on a URL in the textarea as a request
   * to visit the URL.
   */
  const checkForLink = event => {
    const { altKey, target } = event
    if (!altKey) { return }

    event.preventDefault()

    // Find if the insertion point is inside a structure like...
    // "[alt text](https://example.com/path/)" 
    // ... That is, if the insertion point is between the opening
    // and closing parentheses
    const { value, selectionStart } = target
    const upToClick = value.substring(0, selectionStart)
    const linkStart = LINK_START.exec(upToClick)

    if (linkStart) {
      // Check that there is a closing parenthesis, and assume that
      // whatever is in between is a valid URL. If it is invalid,
      // a new tab will be created with the current page in it.
      const start = linkStart.index
      const match = GET_LINK.exec(value.substring(start))
      
      if (match) {
        const link = validLink(match[1])
        if (link) {
          return window.open(link, "_blank")
        }  
      }
    }

    console.log("ERROR in :", value)
  }
  

  const openInBlank = ({ node, ...props }) => {
    // Sanity check. The Markdown module will recognize any of...
    //
    //    /^(https?|ircs?|mailto|xmpp)$/i
    //
    // ... as a safe protocol, and will also allow any number of
    // `/` characters in front of a domain name, but it will allow
    // errors like `httsp://` or `http:/example.com`.
    const { href, children } = props
    if (href && validLink(href)) {
      return (
        <a {...props} target="_blank" />
      )
    } else {
      return <s>invalid link for "{children}"</s>
    }
  }


  const toggleFitViewPort = ({ target }) => {
    const styles = getComputedStyle(target)
    const position = styles.getPropertyValue("position")
    if (position === "fixed") {
      // Collapse
      return target.removeAttribute('style');
    }

    // Expand and centre
    const { naturalWidth, naturalHeight } = target
    const { innerWidth, innerHeight } = window
    const aspect = naturalWidth / naturalHeight
    const fit = innerWidth / innerHeight

    const ratio = (fit > aspect)  // fit to viewport height
      ? Math.min((innerHeight - 20) / naturalHeight, 1)
      : Math.min((innerWidth - 20) / naturalWidth, 1)

    const width = naturalWidth * ratio
    const height = naturalHeight * ratio
    const top = (innerHeight - height) / 2
    const left = (innerWidth - width) / 2

    target.style = `
      position: fixed;
      top: ${top}px;
      left: ${left}px;
      width: ${width}px;
      height: ${height}px;
      border: 1px solid white;
      border-radius: 10px;
      box-shadow: 10px 10px 5px 0px #000;
    `
  }


  const fitViewPort = ({ node, ...props}) => {
    const { src, alt } = props
    return (
      <img
        src={src}
        alt={alt}
        onClick={toggleFitViewPort}
      />
    )
  }

  // Force the browser to open any links in another tab, after
  // checking if the URL might be valid.
  const components = {
    a: openInBlank,
    img: fitViewPort
  }


  const HTML = (hasFocus)
    ? showLinks(hint)
    : <Markdown components={components}>{hint}</Markdown>


  return (
    <div
      className={className}
    >
      { editable && <textarea
          value={hint}
          onMouseMove={reactToLinks}
          onBlur={treatFocus}
          onFocus={treatFocus}
          onChange={onChange}
          onClick={checkForLink}
          spellCheck="false"
        />
      }
      <div className="html">
        {HTML}
      </div>
    </div>
  )
}