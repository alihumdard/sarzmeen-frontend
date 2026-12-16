"use client";

import { useEffect } from "react";

/**
 * The tracking snippets pasted in Settings, inserted into the page.
 *
 * This replaces a pair of fields that took bare ids and built the
 * Google and Facebook tags from them. Ids covered those two vendors and
 * nothing else, and broke whenever one of them changed its snippet.
 * Whole snippets are what every provider hands over, and what the
 * person pasting them expects to use.
 *
 * The insertion is done in script rather than with dangerouslySetInnerHTML
 * because HTML written into the page that way never runs its <script>
 * tags: the browser parses them but will not execute them, so the
 * tracking would silently do nothing. Each script element has to be
 * recreated for the browser to run it.
 *
 * The code is written by an admin and runs on every page of the public
 * site. It never loads in the admin panel.
 */
function insert(html: string, target: HTMLElement, marker: string) {
  const holder = document.createElement("div");
  holder.innerHTML = html;

  const added: Node[] = [];

  Array.from(holder.childNodes).forEach((node) => {
    if (node.nodeName === "SCRIPT") {
      /* A script parsed from innerHTML is inert. Copying it into a
         fresh element is what makes the browser run it. */
      const original = node as HTMLScriptElement;
      const script = document.createElement("script");

      Array.from(original.attributes).forEach((attr) =>
        script.setAttribute(attr.name, attr.value),
      );
      script.text = original.text;
      script.setAttribute(marker, "");

      target.appendChild(script);
      added.push(script);
      return;
    }

    if (node instanceof HTMLElement) {
      node.setAttribute(marker, "");
    }

    target.appendChild(node);
    added.push(node);
  });

  return added;
}

export default function SiteCode({
  headerCode,
  bodyCode,
}: {
  headerCode?: string;
  bodyCode?: string;
}) {
  const head = (headerCode ?? "").trim();
  const body = (bodyCode ?? "").trim();

  useEffect(() => {
    if (!head && !body) return;

    const added: Node[] = [];

    if (head) {
      added.push(...insert(head, document.head, "data-site-head-code"));
    }

    if (body) {
      added.push(...insert(body, document.body, "data-site-body-code"));
    }

    return () => {
      added.forEach((node) => node.parentNode?.removeChild(node));
    };
  }, [head, body]);

  return null;
}
