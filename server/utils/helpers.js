// Shared utility helpers

// Generate a standardised API response
const sendResponse = (res, statusCode, success, message, data = {}) => {
  res.status(statusCode).json({ success, message, ...data });
};

// Paginate mongoose queries
const paginate = async (model, query = {}, options = {}) => {
  const page  = parseInt(options.page)  || 1;
  const limit = parseInt(options.limit) || 10;
  const skip  = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    model.find(query).skip(skip).limit(limit).sort(options.sort || { createdAt: -1 }),
    model.countDocuments(query),
  ]);

  return {
    data: docs,
    pagination: {
      currentPage: page,
      totalPages:  Math.ceil(total / limit),
      totalDocs:   total,
      limit,
    },
  };
};

// Format date to dd-MMM-yyyy (Indian format)
const formatDate = (date) => {
  if (!date) return null;
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

module.exports = { sendResponse, paginate, formatDate };
