export function serializeDoc(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (obj._id !== undefined) {
    obj.id = String(obj._id);
    obj._id = String(obj._id);
  }
  if (obj.user_id !== undefined && obj.user_id !== null) {
    obj.user_id = String(obj.user_id);
  }
  if (obj.interview_id !== undefined && obj.interview_id !== null) {
    obj.interview_id = String(obj.interview_id);
  }
  if (obj.question_id !== undefined && obj.question_id !== null) {
    obj.question_id = String(obj.question_id);
  }
  return obj;
}

export function serializeDocs(docs = []) {
  return docs.map(serializeDoc);
}
