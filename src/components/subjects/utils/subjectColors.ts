
// Get a background color based on subject index
export const getSubjectBackground = (index: number) => {
  const colors = [
    'bg-pastel-green',
    'bg-pastel-blue',
    'bg-pastel-peach',
    'bg-pastel-yellow',
    'bg-pastel-purple',
    'bg-pastel-pink',
    'bg-pastel-orange',
    'bg-pastel-gray',
  ];
  return colors[index % colors.length];
};
