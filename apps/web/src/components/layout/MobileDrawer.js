export class MobileDrawer {
  constructor(sidebarElement, backdropElement) {
    this.sidebar = sidebarElement;
    this.backdrop = backdropElement;
    this.isOpen = false;
    this.initEvents();
  }

  initEvents() {
    if (this.backdrop) {
      this.backdrop.addEventListener("click", () => this.close());
    }
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    this.isOpen = true;
    if (this.sidebar) this.sidebar.classList.add("mobile-open");
    if (this.backdrop) this.backdrop.classList.add("active");
  }

  close() {
    this.isOpen = false;
    if (this.sidebar) this.sidebar.classList.remove("mobile-open");
    if (this.backdrop) this.backdrop.classList.remove("active");
  }
}
