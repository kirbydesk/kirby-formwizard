/**
 * The Panel menu with groups to unfold: entries with the same `menuGroup`
 * ({ id, text, icon }) – two or more – under one button; a single one stays
 * as it is. Unfolded as the visitor left it (remembered in the browser), or
 * when one of them is open; folded by hand, it stays folded.
 */
const key = (id) => 'kirbydesk.menu.' + id;

const remembered = (id) => {
	try {
		return localStorage.getItem(key(id)) === 'open';
	} catch (e) {
		return false;
	}
};

export default {
	extends: 'k-panel-menu',
	data() {
		return { unfolded: {} };
	},
	computed: {
		menus() {
			// (Kirby 6: the items as a prop, each as { component, key, props },
			// the group as the class "fw-menu-group-…"; Kirby 5: from the Panel,
			// each the button's props with its menuGroup)
			const entries = Array.isArray(this.items) ? this.items : this.$panel.menu.entries;
			const kirby6 = Array.isArray(this.items);
			const props = (entry) => (kirby6 && entry && entry.props) || entry;
			const item = (id, button) => (kirby6 ? { component: 'k-button', key: id, props: { ...button, id } } : { ...button, id });
			const groupOf = (entry) => {
				const p = props(entry);
				if (!p || typeof p !== 'object') return null;
				if (p.menuGroup) return p.menuGroup;
				const m = String(p.class || '').match(/\bfw-menu-group-([\w-]+)/);
				return m ? { id: m[1], text: this.$t('formwizard.forms'), icon: 'email' } : null;
			};

			const count = {};
			for (const entry of entries) {
				const group = groupOf(entry);
				if (group) count[group.id] = (count[group.id] ?? 0) + 1;
			}

			const out = [];
			const seen = {};
			for (const entry of entries) {
				const group = groupOf(entry);
				if (!group) {
					out.push(entry);
					continue;
				}
				const { menuGroup, ...button } = props(entry);
				if (count[group.id] < 2) {
					out.push(entry);
					continue;
				}
				const children = entries.filter((e) => groupOf(e)?.id === group.id).map(props);
				const current = children.some((e) => e.current);
				const open = this.unfolded[group.id] ?? (current || remembered(group.id));
				if (!seen[group.id]) {
					seen[group.id] = true;
					// (something new in it: the sum of its badges instead of the arrow)
					const sum = children.reduce((total, e) => total + (parseInt(e.badge?.text, 10) || 0), 0);
					// (its state in the id: the button passes on no other attribute)
					out.push(item('k-menu-group-' + (open ? 'open-' : '') + group.id, {
						text: group.text,
						icon: group.icon,
						dropdown: sum === 0,
						...(sum ? { badge: { text: String(sum), theme: 'notice' } } : {}),
						click: () => this.toggleGroup(group.id, open),
					}));
				}
				if (open) out.push(item('k-menu-child-' + group.id + '-' + out.length, button));
			}
			return this.$helper.array.split(out, '-');
		},
	},
	methods: {
		toggleGroup(id, open) {
			// (the menu folded to its icons: opened, the group unfolded)
			// (Kirby 6: its state as a prop and "toggle" to its parent)
			const isOpen = typeof this.isOpen === 'boolean' ? this.isOpen : this.$panel.menu.isOpen;
			if (!isOpen) {
				if (typeof this.isOpen === 'boolean') this.$emit('toggle');
				else this.$panel.menu.toggle();
				open = false;
			}
			this.unfolded = { ...this.unfolded, [id]: !open };
			try {
				localStorage.setItem(key(id), open ? 'closed' : 'open');
			} catch (e) {}
		},
	},
};
