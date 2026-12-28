// Language of the pages that hold both English and Chinese, set by the URL:
//   page.html           English  (elements marked .lang-en / .ft-en)
//   page.html?lang=zh   Chinese  (elements marked .lang-zh / .ft-zh)
// Load this in <head>, after <title data-zh="...">, so the page never flashes the wrong language.
if (new URLSearchParams(location.search).get("lang") === "zh") {
  document.documentElement.lang = "zh";
  document.title = document.querySelector("title").getAttribute("data-zh") || document.title;
}
