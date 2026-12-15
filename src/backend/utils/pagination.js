export function getPagination(query) {
    const page = Math.max(
        1,
        parseInt(query.page, 10) || 1
    );

    const limit = Math.min(
        100,
        Math.max(1, parseInt(query.limit, 10) || 10)
    );

    const offset = (page - 1) * limit;

    return { page, limit, offset };
}

export function paginatedResponse(result, page, limit) {
    const total = result.count;

    return {
        page,
        limit,
        total,
        next: page * limit < total
            ? page + 1
            : null,
        data: result.rows
    };
}