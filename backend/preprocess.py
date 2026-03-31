import cv2
from PIL import Image
import pytesseract
import numpy as np

def load_image(path):
    img = cv2.imread(path)
    if img is not None:
        return img
    # Fallback to PIL for files with Unicode issues
    try:
        pil_img = Image.open(path)
        if pil_img.mode != 'RGB':
            pil_img = pil_img.convert('RGB')
        img = np.array(pil_img)
        img = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)
        return img
    except:
        return None

# im=Image.open(im_file)
# print(im)
# print(im.size)
# im1=im.rotate(180)
# im1.show()
# im1.save("Data//rotated01.jpg")

# cv2.imshow("orginal image",im)#("title",im)
# cv2.waitKey(0)

def displayim(title,image):
    cv2.imshow(title,image)#("title" or window name ,im)
    cv2.waitKey(0)

# displayim("orginal image",im)

#inverted image
def invert_img(im):
    inverted_im=cv2.bitwise_not(im)
    # cv2.imwrite("Data//Output/inverted.jpg",inverted_im)
    # displayim("inverted image",inverted_im)
    return inverted_im

# invert_img(im)

#Binarization

#Grayscale image



# grayscale(im)

# #thresholding the image

# th,bw_image=cv2.threshold(grayscale(im),60,255,cv2.THRESH_BINARY)
# displayim("B&W image",bw_image)

#Dilation and Erosion 
#NOTE-works on inverted image

#1)Dilation
#thick font

def thick_font(image):
    im=invert_img(image)
    kernel=np.ones((2,2),np.uint8)
    im=cv2.dilate(im,kernel,iterations=1)
    im=invert_img(im)
    return im

#2)Erosion
#thin font

def thin_font(image):
    im=invert_img(image)
    kernel=np.ones((2,2),np.uint8)
    im=cv2.erode(im,kernel,iterations=1)
    im=invert_img(im)
    return im

# displayim("thin font image",thin_font((bw_image)))
# displayim("thick font image",thick_font((bw_image)))

#Noise removal

def noise_removal(im):
    kernel=np.ones((1,1),np.uint8)
    im=cv2.dilate(im,kernel,iterations=1)
    kernel=np.ones((1,1),np.uint8)
    im=cv2.erode(im,kernel,iterations=1)
    im=cv2.morphologyEx(im,cv2.MORPH_CLOSE,kernel)
    im=cv2.medianBlur(im,3)

    return im

# displayim("no noise image",noise_removal(bw_image))

# invert_img(bw_image)


#Removing Borders from an  image
def remove_borders(image):
    contours, heiarchy = cv2.findContours(image, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cntsSorted = sorted(contours, key=lambda x:cv2.contourArea(x))
    cnt = cntsSorted[-1]
    x, y, w, h = cv2.boundingRect(cnt)
    crop = image[y:y+h, x:x+w]
    return (crop)

#Adding borders to an image

def add_border(image):
    # color=[0,0,0]
    color=[255,255,255]
    top,bottom,left,right=[150]*4
    added_border=cv2.copyMakeBorder(image,top,bottom,left,right,cv2.BORDER_CONSTANT,value=color)
    return added_border

# displayim("border added image",add_border(im))
# displayim("border removed image",remove_borders(add_border(im)))

# f=invert_img(bw_image)
# cv2.imwrite("Data//Output/bw_inverted.jpg",f)
# displayim("final",f)


# displayim("titled image",imr)

def getSkewAngle(cvImage) -> float:
    if cvImage is None:
        return 0.0
    # Prep image, copy, convert to gray scale, blur, and threshold
    newImage = cvImage.copy()
    gray = cv2.cvtColor(newImage, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (9, 9), 0)
    thresh = cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)[1]

    # Apply dilate to merge text into meaningful lines/paragraphs.
    # Use larger kernel on X axis to merge characters into single line, cancelling out any spaces.
    # But use smaller kernel on Y axis to separate between different blocks of text
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (30, 5))
    dilate = cv2.dilate(thresh, kernel, iterations=2)

    # Find all contours
    contours, hierarchy = cv2.findContours(dilate, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    contours = sorted(contours, key = cv2.contourArea, reverse = True)
    for c in contours:
        rect = cv2.boundingRect(c)
        x,y,w,h = rect
        cv2.rectangle(newImage,(x,y),(x+w,y+h),(0,255,0),2)

    # Find largest contour and surround in min area box
    largestContour = contours[0]
    print (len(contours))
    minAreaRect = cv2.minAreaRect(largestContour)
    cv2.imwrite("Data//Output/boxes.jpg", newImage)
    # Determine the angle. Convert it to the value that was originally used to obtain skewed image
    angle = minAreaRect[-1]
    if angle < -45:
        angle = 90 + angle
    return -1.0 * angle
# Rotate the image around its center
def rotateImage(cvImage, angle: float):
    if cvImage is None:
        return None
    newImage = cvImage.copy()
    (h, w) = newImage.shape[:2]
    center = (w // 2, h // 2)
    M = cv2.getRotationMatrix2D(center, angle, 1.0)
    newImage = cv2.warpAffine(newImage, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    return newImage

def deskew(cvImage):
    if cvImage is None:
        return None
    angle = getSkewAngle(cvImage)
    return rotateImage(cvImage, -1.0 * angle)


# Find all contours
def contours(im):
    # Prep image, copy, convert to gray scale, blur, and threshold
    newImage = im.copy()
    gray = cv2.cvtColor(newImage, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (9, 9), 0)
    thresh = cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)[1]

    # Apply dilate to merge text into meaningful lines/paragraphs.
    # Use larger kernel on X axis to merge characters into single line, cancelling out any spaces.
    # But use smaller kernel on Y axis to separate between different blocks of text
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (30, 5))
    dilate = cv2.dilate(thresh, kernel, iterations=2)
    contours, hierarchy = cv2.findContours(dilate, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    contours = sorted(contours, key = cv2.contourArea, reverse = True)
    for c in contours:
        rect = cv2.boundingRect(c)
        x,y,w,h = rect
        cv2.rectangle(newImage,(x,y),(x+w,y+h),(0,255,0),2)

    # Find largest contour and surround in min area box
    largestContour = contours[0]
    print (len(contours))
    minAreaRect = cv2.minAreaRect(largestContour)
    cv2.imwrite("Data//Output/boxes.jpg", newImage)

    return newImage

# displayim("contoured Image",contours(im))

# im3=im3.rotate(90)

# fixed = deskew(im3)
# cv2.imwrite("Data//Output/rotated_fixed.jpg", fixed)
# displayim("im3 rotated 1",fixed)
def grayscale(image):
    if image is None:
        return None
    gray_image=cv2.cvtColor(image,cv2.COLOR_BGR2GRAY)
    # cv2.imwrite("Data//Output/grayscaled.jpg",gray_image)
    # displayim("Grayscale image",gray_image)

    #thresholding the image

    th,bw_image=cv2.threshold(gray_image,125,255,cv2.THRESH_BINARY)
    # displayim("B&W image",bw_image)
    
    return bw_image

# ── NEW: accepts raw bytes from FastAPI upload, returns preprocessed JPEG bytes ──
# Called by main.py inside /extract — no files, no hardcoded paths.
def preprocess_from_bytes(raw_bytes: bytes) -> bytes:
    """
    raw_bytes : bytes received from UploadFile
    returns   : preprocessed JPEG bytes ready to send to Azure — nothing saved to disk
    Pipeline  : decode → deskew → grayscale+threshold → thick_font
    """
    arr = np.frombuffer(raw_bytes, dtype=np.uint8)
    im  = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if im is None:
        return raw_bytes           # can't decode → pass original to Azure as-is
    s1 = deskew(im)
    s2 = grayscale(s1)
    s3 = thick_font(s2)
    success, buffer = cv2.imencode(".jpg", s3, [cv2.IMWRITE_JPEG_QUALITY, 95])
    return buffer.tobytes() if success else raw_bytes