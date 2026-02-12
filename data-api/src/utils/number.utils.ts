const isNumber = (str: string) => {
  if (!isNaN(+str)) {
    return true;
  }
  return false;
};

export default isNumber;
