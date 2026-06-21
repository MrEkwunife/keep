import "./style.css";

class App {
  $form: HTMLFormElement;
  $noteTitle: HTMLInputElement;
  $noteText: HTMLInputElement;
  $formButtons: HTMLDivElement;
  $notes: HTMLDivElement;
  $placeholder: HTMLDivElement;
  $formCloseButton: HTMLButtonElement;
  $modal: HTMLDivElement;
  $modalTitle: HTMLInputElement;
  $modalText: HTMLInputElement;
  $modalCloseButton: HTMLSpanElement;
  $colorTooltip: HTMLDivElement;

  private tooltipCloseTimer?: number;

  notes: { title: string; text: string; color: string; id: number }[];
  title: string;
  text: string;
  id: string;

  constructor() {
    this.notes = JSON.parse(localStorage.getItem("notes") ?? "[]");
    this.title = "";
    this.text = "";
    this.id = "";

    this.$form = document.querySelector("#form")!;
    this.$noteTitle = document.querySelector("#note-title")!;
    this.$noteText = document.querySelector("#note-text")!;
    this.$formButtons = document.querySelector("#form-buttons")!;
    this.$notes = document.querySelector("#notes")!;
    this.$placeholder = document.querySelector("#placeholder")!;
    this.$formCloseButton = document.querySelector("#form-close-button")!;
    this.$modal = document.querySelector(".modal")!;
    this.$modalTitle = document.querySelector(".modal-title")!;
    this.$modalText = document.querySelector(".modal-text")!;
    this.$modalCloseButton = document.querySelector(".modal-close-button")!;
    this.$colorTooltip = document.querySelector("#color-tooltip")!;

    this.render();
    this.addEventListeners();
  }

  addEventListeners() {
    document.body.addEventListener("click", (event) => {
      this.handleFormClicked(event);
      this.selectNote(event);
      this.openModal(event);
      this.deleteNote(event);
    });

    document.body.addEventListener("mouseover", (event) => {
      this.openTooltip(event);
    });

    document.body.addEventListener("mouseout", (event) => {
      this.closeTooltip(event);
    });

    this.$colorTooltip.addEventListener("mouseover", () => {
      clearTimeout(this.tooltipCloseTimer);
      this.$colorTooltip.style.display = "flex";
    });

    this.$colorTooltip.addEventListener("mouseout", () => {
      this.tooltipCloseTimer = window.setTimeout(() => {
        this.$colorTooltip.style.display = "none";
      }, 200);
    });

    this.$colorTooltip.addEventListener("click", (event) => {
      console.log("clikced");
      const color = (event.target as HTMLElement).dataset.color;
      if (color) {
        this.editNoteColor(color);
      }
    });

    this.$form.addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(this.$form);
      let title = formData.get("note-title");
      const text = formData.get("note-text");

      if (!title || typeof title !== "string" || title.trim() === "") {
        title = "";
      }

      if (!text || typeof text !== "string" || text.trim() === "") {
        return;
      }

      this.addNote({ title, text });
    });

    this.$formCloseButton.addEventListener("click", (event) => {
      event.stopPropagation();
      this.closeForm();
    });

    this.$modalCloseButton.addEventListener("click", () => {
      this.closeModal();
    });
  }

  handleFormClicked(event: MouseEvent) {
    const isFormClicked = this.$form.contains(event.target as Node);
    const title = this.$noteTitle.value;
    const text = this.$noteText.value;
    const hasNote = title || text;

    if (isFormClicked) {
      this.openForm(event);
    } else if (hasNote) {
      this.addNote({ title, text });
    } else {
      this.closeForm();
    }
  }

  openForm(event: MouseEvent) {
    if ((event.target as HTMLElement).matches(".toolbar-delete")) return;

    this.$form.classList.add("form-open");
    this.$noteTitle.style.display = "block";
    this.$formButtons.style.display = "block";
  }

  openModal(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.closest(".toolbar")) return;
    if (target.closest(".note")) {
      this.$modal.classList.toggle("open-modal");
      this.$modalTitle.value = this.title;
      this.$modalText.value = this.text;
    }
  }

  openTooltip(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.matches(".toolbar-color")) return;

    clearTimeout(this.tooltipCloseTimer); // cancel any pending close
    this.id = target.dataset.id as string;
    const noteCoords = target.getBoundingClientRect();
    const horizontal = noteCoords.left;
    const vertical = window.scrollY - 30;
    this.$colorTooltip.style.transform = `translate(${horizontal}px, ${vertical}px)`;
    this.$colorTooltip.style.display = "flex";
  }

  closeForm() {
    this.$form.classList.remove("form-open");
    this.$noteTitle.style.display = "none";
    this.$formButtons.style.display = "none";
    this.$noteTitle.value = "";
    this.$noteText.value = "";
  }

  closeModal() {
    this.editNote();
    this.$modal.classList.toggle("open-modal");
  }

  closeTooltip(event: MouseEvent) {
    if (!(event.target as HTMLElement).matches(".toolbar-color")) return;

    // give the user a grace window to move onto the tooltip itself
    this.tooltipCloseTimer = window.setTimeout(() => {
      this.$colorTooltip.style.display = "none";
    }, 200);
  }

  addNote(note: { title: string; text: string }) {
    const newNote = {
      title: note.title,
      text: note.text,
      color: "white",
      id: this.notes.length > 0 ? this.notes[this.notes.length - 1].id + 1 : 0,
    };

    this.notes = [...this.notes, newNote];
    this.render();
    this.closeForm();
  }

  selectNote(event: MouseEvent) {
    const $selectedNote = (event.target as HTMLElement).closest(".note");
    if (!$selectedNote) return;

    const [$noteTitle, $noteText] = $selectedNote.children;
    this.title = $noteTitle.textContent;
    this.text = $noteText.textContent;
    this.id = ($selectedNote as HTMLElement).dataset.id as string;
  }

  editNote() {
    const title = this.$modalTitle.value;
    const text = this.$modalText.value;
    this.notes = this.notes.map((note) =>
      note.id === Number(this.id) ? { ...note, title, text } : note,
    );

    this.render();
  }

  editNoteColor(color: string) {
    this.notes = this.notes.map((note) =>
      note.id === Number(this.id) ? { ...note, color } : note,
    );

    this.render();
  }

  deleteNote(event: MouseEvent) {
    event.stopPropagation();
    const target = event.target as HTMLElement;
    if (!target.matches(".toolbar-delete")) return;
    const id = target.dataset.id;
    this.notes = this.notes.filter((note) => note.id != Number(id));
    this.render();
  }

  render() {
    this.saveNotes();
    this.displayNotes();
  }

  saveNotes() {
    localStorage.setItem("notes", JSON.stringify(this.notes));
  }

  displayNotes() {
    const hasNotes = this.notes.length > 0;
    this.$placeholder.style.display = hasNotes ? "none" : "flex";
    this.$notes.innerHTML = this.notes
      .map(
        (note) => `
      <div style="background: ${note.color};" class="note" data-id=${note.id}>
        <div class="${note.title && "note-title"}">${note.title}</div>
        <div class="note-text">${note.text}</div>
        <div class="toolbar-container">
          <div class="toolbar">
            <svg class="toolbar-color" data-id=${note.id} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 320C64 178.6 178.6 64 320 64C461.4 64 576 178.6 576 320C576 461.4 461.4 576 320 576C178.6 576 64 461.4 64 320z"/></svg>
            <svg class="toolbar-delete" data-id=${note.id} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M232.7 69.9L224 96L128 96C110.3 96 96 110.3 96 128C96 145.7 110.3 160 128 160L512 160C529.7 160 544 145.7 544 128C544 110.3 529.7 96 512 96L416 96L407.3 69.9C402.9 56.8 390.7 48 376.9 48L263.1 48C249.3 48 237.1 56.8 232.7 69.9zM512 208L128 208L149.1 531.1C150.7 556.4 171.7 576 197 576L443 576C468.3 576 489.3 556.4 490.9 531.1L512 208z"/></svg>
          </div>
        </div>
      </div>
    `,
      )
      .join("");
  }
}

new App();
