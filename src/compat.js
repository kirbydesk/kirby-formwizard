/* Kirby 6 runs the Panel on Vue 3, Kirby 5 on Vue 2: on Vue 3 what Vue 2
   had – $set and $delete (a plain assignment is reactive there) and the
   hooks beforeDestroy and destroyed (Vue 3: beforeUnmount, unmounted).
   On Vue 2 nothing. (Each plugin adds it once – the first one wins.) */
const hooks = (vm, name) => {
	const hook = vm.$options[name];
	(Array.isArray(hook) ? hook : hook ? [hook] : []).forEach(fn => fn.call(vm));
};

export default {
	install(app) {
		const g = app && app.config && app.config.globalProperties;
		if (!g || g.$pwCompat) return;
		g.$pwCompat = true;
		g.$set = g.$set || ((object, key, value) => { object[key] = value; return value; });
		g.$delete = g.$delete || ((object, key) => { delete object[key]; });
		app.mixin({
			beforeUnmount() { hooks(this, 'beforeDestroy'); },
			unmounted() { hooks(this, 'destroyed'); },
		});
	},
};
