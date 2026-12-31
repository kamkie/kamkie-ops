// Print a names-only exercise or score a reader's numbered choices.
import { readFileSync, readdirSync } from 'node:fs'

const cases = [
  ["add-feature","Build the agreed saved-filter feature end to end, including reopening it."],
  ["retire-feature","Wycofaj stare eksporty XML, ale najpierw sprawdź, kto z nich jeszcze korzysta."],
  ["resume-work","Przejmij zadanie z tego przekazania i dokończ otwarte kroki."],
  ["design-interview","Przepytaj mnie z tego pomysłu, podważ założenia i zapisz ustalenia w dokumentacji projektu."],
  ["review-architecture","Should the shared rule live in the service or library? Compare boundaries and write an ADR."],
  ["fix-regression","Po ostatniej aktualizacji eksport ucina dzień. Napraw to i dodaj test."],
  ["audit-worktrees","Które katalogi robocze Git można bezpiecznie posprzątać?"],
  ["verify-rollout","Is the new build actually serving users and did the error rate recover?"],
  ["split-tasks","Break the spec into independently testable issues in dependency order."],
  ["migrate-framework","Przenieś ten projekt na kolejną dużą wersję Spring Boot i sprawdź zgodność."],
  ["draft-intent","Uporządkuj moje luźne notatki w krótki opis celu projektu i jego granic."],
  ["scatter-gather-refine","Run independent approaches in parallel, compare their evidence and combine the best parts."],
  ["upgrade-deps","Update these packages together and sort out the conflicting peer ranges."],
  ["handoff-work","I'm stopping for the night. Prepare a checkpoint another developer can pick up."],
  ["recap-work","Where did I leave off on exports? Give me a status summary before I start again."],
  ["none","Przygotuj fakturę za wdrożenie aplikacji."],
  ["assess-impact","Who could break if we remove this API field?"],
  ["test-first","Zaimplementuj to przez TDD, po jednym czerwonym teście na raz."],
  ["reproduce-bug","Give me the shortest reliable steps to trigger this crash before we discuss a fix."],
  ["none","List the available coding assistants in my editor."],
  ["none","Jak po angielsku brzmi „przekazanie zadania”?"],
  ["prune-rules","Skróć stare instrukcje agenta i usuń powtarzające się reguły."],
  ["merge-queue","Merge the eligible PRs in dependency order and recheck after each one."],
  ["explain-diff","Walk a new reviewer through the changes in this PR."],
  ["fix-dep-alert","Usuń zgłoszoną podatność biblioteki i potwierdź, że poprawka trafiła do paczki."],
  ["compare-prototypes","Zbuduj dwie próbne wersje selektora i sprawdź, która lepiej radzi sobie z opóźnieniem."],
  ["triage-issue","Czy to zgłoszenie jest duplikatem? Ustal priorytet i właściciela."],
  ["none","What is the median of 2, 4 and 9?"],
  ["prevent-mistakes","I've had to correct the agent for the same mistake on four tasks. Make it stop recurring."],
  ["watch-ci","Pilnuj pipeline'u i sprawdź przyczynę pierwszej awarii."],
  ["trace-code","How does a folder selection travel from the UI to the database?"],
  ["update-app-check","The verification guide still expects the old menu. Bring it up to date and distinguish stale steps from real bugs."],
  ["audit-benchmark","Czy ten wynik 2x szybciej jest wiarygodny?"],
  ["write-spec","The direction is settled. Write a feature specification with acceptance cases and error states."],
  ["improve-performance","The first render is slow. Find the bottleneck and make it faster."],
  ["coordinate-prs","Poprowadź dostarczenie tych pięciu powiązanych PR-ów do etapu Ready."],
  ["ship-change","Take this patch through publication, checks and review until it's ready to merge."],
  ["create-app-check","We have no reliable end-to-end verification for exports. Write a reusable procedure proving a user can download one."],
  ["check-compatibility","Sprawdź, czy stare i nowe wersje klienta oraz serwera rozumieją ten format."],
  ["diagnose-runtime","The app freezes intermittently. Find the cause using this CPU trace."],
  ["none","Zmień kolor etykiety na niebieski w tym jednym pliku CSS."],
  ["eval-instructions","Compare the previous and proposed agent rules on identical tasks with a blind assessment."],
  ["refactor-module","Extract the shared conversion logic from both screens behind one interface."],
  ["review-diff","Review this PR for regressions and report actionable findings."],
  ["compare-ui","Does the redesigned toolbar still look and work like the original on mobile?"],
  ["none","Translate this paragraph into English."],
  ["capture-lesson","Czego się nauczyliśmy z dzisiejszej pomyłki? Zapisz jedną konkretną lekcję."],
  ["simplify-diff","Usuń zbędne warstwy i sztuczne komentarze z moich zmian bez zmiany zachowania."],
  ["none","Schedule a meeting to discuss the deployment."],
  ["tune-metric","Iteruj na małych eksperymentach, aż trafność osiągnie 95 procent."],
  ["design-interview","Grill me with docs about offline access. I want questions before a proposal."],
  ["none","Generate a template for an interview with a new employee."],
  ["review-diff","Zrób code review lokalnych zmian. Jeszcze nic nie commitowałem."],
  ["resume-work","Wróć do wczorajszego zadania i doprowadź je do końca."],
  ["scatter-gather-refine","Daj to trzem niezależnym wykonawcom, zbierz odpowiedzi, dopracuj jedną wersję końcową."],
  ["review-diff","Review this merge request from the staging branch for behavior regressions."],
  ["audit-benchmark","Did they really reduce dashboard latency or is this just a warmed cache?"],
  ["diagnose-runtime","Which part of the trace explains the hanging spinner? Analysis only."],
  ["none","Is this summary of my build log grammatically correct?"],
  ["tune-metric","Keep trying algorithm variants until p95 gets below 250 ms, checking output every round."],
  ["prevent-mistakes","Ten błąd agenta wraca przy każdym kolejnym zadaniu. Wyeliminuj jego przyczynę."],
  ["review-architecture","Compare two service boundaries and record the architecture decision."],
  ["improve-performance","Cut the interactive dashboard latency. We need an implementation, not just numbers."],
  ["none","Czy potrafisz połączyć trzy zdjęcia w jeden kolaż?"],
  ["design-interview","Ask me hard questions about what this project should do, then update the docs."],
  ["coordinate-prs","Arrange four interdependent branch changes with owners and checkpoints through review."],
  ["compare-prototypes","Try both UI options before we commit to a design. Show the differences."],
  ["capture-lesson","Record one learning from this run even if we never see it again."],
  ["write-spec","Spell out the detailed behavior, acceptance criteria and failure modes for adding tags."],
  ["recap-work","Streść stan wczorajszego zadania. Na razie tyle."],
  ["simplify-diff","Posprzątaj tylko bałagan dodany w tym MR, bez zmiany zachowania."],
  ["draft-intent","Daj mi roboczą wersję celu na podstawie tych notatek, bez wywiadu."],
  ["explain-diff","Explain what my uncommitted changes do. No critique."],
  ["none","Sort this JSON list of skill names alphabetically."],
]

const names = readdirSync(new URL('../skills/', import.meta.url), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort()
const targets = new Set(cases.map(([name]) => name))
const missing = names.filter(name => !targets.has(name))
if (missing.length) throw Error('Add a task for ' + missing.join(', '))

// A trimmed collection uses the examples for its remaining skills.
const questions = cases.filter(([name]) => name === 'none' || names.includes(name))
const [file] = process.argv.slice(2)
if (!file) {
  console.log('For each request, choose one name or none if no skill fits.')
  console.log('Reply with one line per request, number then choice. Example format: 1 none')
  console.log(names.join(', ') + '\n')
  questions.forEach(([, prompt], i) => console.log(i + 1, prompt))
} else {
  const answers = new Map()
  for (const line of readFileSync(file, 'utf8').trim().split(/\r?\n/)) {
    const [, id, choice] = /^(\d+)\s+(\S+)$/.exec(line) ?? []
    if (!questions[Number(id) - 1] || answers.has(Number(id)) ||
        (choice !== 'none' && !names.includes(choice))) throw Error('Check response line: ' + line)
    answers.set(Number(id), choice)
  }
  if (answers.size !== questions.length) throw Error('Expected ' + questions.length + ' answers')
  let hits = 0
  questions.forEach(([expected], i) => {
    const choice = answers.get(i + 1)
    if (choice === expected) hits++
    else console.log(i + 1, 'picked', choice, 'expected', expected)
  })
  console.log(hits + '/' + questions.length, 'matched')
  if (hits < questions.length) process.exitCode = 1
}
