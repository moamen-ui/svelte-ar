import { defineParams } from '@sveltejs/kit/params';

export const params = defineParams({
	documentation(param) {
		return param;
	}
});
